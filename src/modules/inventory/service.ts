import { eq, inArray, sql } from "drizzle-orm";
import { db, DrizzleTx } from "../../infrastructure/db/client";
import { inventoryLevels, productVariants } from "../../infrastructure/db/schema";
import {
  InactiveVariantError,
  InsufficientStockError,
  InventoryReservationItem,
  StockBelowReservedError,
  StockOutOfRangeError,
} from "./types";

// PostgreSQL compares UUID values, not the caller's spelling. Use the same
// order for each single-row UPDATE as the ORDER BY on multi-row lock reads.
function orderedItems(items: InventoryReservationItem[]) {
  const quantities = new Map<string, number>();
  for (const item of items) {
    if (item.quantity <= 0) continue;
    const id = item.variantId.toLowerCase();
    quantities.set(id, (quantities.get(id) ?? 0) + item.quantity);
  }
  return [...quantities.keys()]
    .sort()
    .map((variantId) => ({ variantId, quantity: quantities.get(variantId)! }));
}

export class InventoryService {
  async getStock(variantId: string, tx?: DrizzleTx) {
    const client = tx ?? db;
    const [level] = await client
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, variantId))
      .limit(1);

    return level ?? null;
  }

  /** Lock the complete write set before applying a purchase or an import.
   * Cart checks can share the rows with other readers; they never reserve.
   * ORDER BY, not the order of the IN list, controls row lock acquisition. */
  async lockStockRows(
    variantIds: string[],
    tx: DrizzleTx,
    strength: "update" | "share" = "update",
  ) {
    if (!variantIds.length) return [];
    return tx
      .select()
      .from(inventoryLevels)
      .where(inArray(inventoryLevels.variantId, variantIds))
      .orderBy(inventoryLevels.variantId)
      .for(strength);
  }

  /**
   * Reserves stock atomically using PostgreSQL SELECT ... FOR UPDATE row locks.
   * Sorts variant IDs deterministically to prevent relational deadlocks.
   */
  async reserveStock(items: InventoryReservationItem[], tx?: DrizzleTx) {
    const ordered = orderedItems(items);
    if (!ordered.length) return;
    const sortedVariantIds = ordered.map((item) => item.variantId);

    const executeReservation = async (transaction: DrizzleTx) => {
      // A cart read (or an earlier stock check) is not purchase authorization.
      // FOR SHARE conflicts with retirement, including a non-key UPDATE. If
      // the editor wins we see the updated row; otherwise our order holds the
      // lock through commit. Do not gate settlement or release of an old hold.
      const variants = await transaction
        .select({
          id: productVariants.id,
          isActive: productVariants.isActive,
          sku: productVariants.sku,
        })
        .from(productVariants)
        .where(inArray(productVariants.id, sortedVariantIds))
        .orderBy(productVariants.id)
        .for("share");
      const byId = new Map(variants.map((variant) => [variant.id, variant]));
      for (const { variantId: id, quantity } of ordered) {
        const variant = byId.get(id);
        if (!variant) throw new InsufficientStockError(id, quantity, 0);
        if (!variant.isActive) throw new InactiveVariantError(id, variant.sku);
      }

      const lockedRows = await this.lockStockRows(sortedVariantIds, transaction);
      const rowMap = new Map(lockedRows.map((r) => [r.variantId, r]));

      // Verify availability across all requested items
      for (const { variantId, quantity: required } of ordered) {
        const row = rowMap.get(variantId);
        const available = row ? row.availableStock : 0;

        if (!row || available < required) {
          throw new InsufficientStockError(variantId, required, available);
        }
      }

      // Apply reservation: transfer availableStock -> reservedStock
      for (const { variantId, quantity } of ordered) {
        await transaction
          .update(inventoryLevels)
          .set({
            availableStock: sql`${inventoryLevels.availableStock} - ${quantity}`,
            reservedStock: sql`${inventoryLevels.reservedStock} + ${quantity}`,
            updatedAt: new Date(),
          })
          .where(eq(inventoryLevels.variantId, variantId));
      }
    };

    return tx ? executeReservation(tx) : db.transaction(executeReservation);
  }

  /**
   * Releases previously held stock reservation back to available inventory.
   */
  async releaseReservation(items: InventoryReservationItem[], tx?: DrizzleTx) {
    const ordered = orderedItems(items);
    if (!ordered.length) return;

    const executeRelease = async (transaction: DrizzleTx) => {
      for (const item of ordered) {
        await transaction
          .update(inventoryLevels)
          .set({
            availableStock: sql`${inventoryLevels.availableStock} + ${item.quantity}`,
            reservedStock: sql`GREATEST(0, ${inventoryLevels.reservedStock} - ${item.quantity})`,
            updatedAt: new Date(),
          })
          .where(eq(inventoryLevels.variantId, item.variantId));
      }
    };

    return tx ? executeRelease(tx) : db.transaction(executeRelease);
  }

  /**
   * Commits reserved stock upon completed payment, reducing total and reserved stock.
   */
  async commitStock(items: InventoryReservationItem[], tx?: DrizzleTx) {
    const ordered = orderedItems(items);
    if (!ordered.length) return;

    const executeCommit = async (transaction: DrizzleTx) => {
      for (const item of ordered) {
        await transaction
          .update(inventoryLevels)
          .set({
            totalStock: sql`GREATEST(0, ${inventoryLevels.totalStock} - ${item.quantity})`,
            reservedStock: sql`GREATEST(0, ${inventoryLevels.reservedStock} - ${item.quantity})`,
            updatedAt: new Date(),
          })
          .where(eq(inventoryLevels.variantId, item.variantId));
      }
    };

    return tx ? executeCommit(tx) : db.transaction(executeCommit);
  }

  /**
   * Locks one inventory row and writes a new total, keeping
   * `availableStock = totalStock - reservedStock`. The lock is held until the
   * caller's transaction commits; the helper refuses a total below reserved.
   */
  private async applyTotalStock(
    variantId: string,
    tx: DrizzleTx,
    nextTotal: (currentTotal: number) => number,
  ) {
    const [current] = await tx
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, variantId))
      .for("update")
      .limit(1);
    if (!current) return null;

    const totalStock = nextTotal(current.totalStock);
    if (totalStock > 2_147_483_647) {
      throw new StockOutOfRangeError(variantId, totalStock);
    }
    if (!Number.isInteger(totalStock) || totalStock < current.reservedStock) {
      throw new StockBelowReservedError(variantId, totalStock, current.reservedStock);
    }

    const [updated] = await tx
      .update(inventoryLevels)
      .set({
        totalStock,
        availableStock: totalStock - current.reservedStock,
        updatedAt: new Date(),
      })
      .where(eq(inventoryLevels.variantId, variantId))
      .returning();

    return updated ?? null;
  }

  /**
   * Sets an absolute stock target under a row lock. A target below the
   * reserved quantity is rejected rather than silently clamping.
   */
  async setStock(variantId: string, target: number, tx?: DrizzleTx) {
    if (!Number.isInteger(target) || target < 0 || target > 2_147_483_647) {
      throw new Error("target stock must be an integer in the database range");
    }

    const execute = async (transaction: DrizzleTx) => {
      const updated = await this.applyTotalStock(variantId, transaction, () => target);
      if (updated) return updated;

      const [created] = await transaction
        .insert(inventoryLevels)
        .values({
          variantId,
          totalStock: target,
          reservedStock: 0,
          availableStock: target,
        })
        .returning();
      return created ?? null;
    };

    if (tx) return execute(tx);
    return db.transaction(execute);
  }

  /**
   * Directly adjusts total inventory (e.g. for restocking or manual reconciliation).
   * Opens its own transaction when no transaction is supplied so the row lock
   * covers the validation and the write.
   */
  async adjustStock(variantId: string, adjustment: number, tx?: DrizzleTx) {
    if (!Number.isInteger(adjustment)) {
      throw new Error("stock adjustment must be an integer");
    }

    const execute = (transaction: DrizzleTx) =>
      this.applyTotalStock(variantId, transaction, (currentTotal) => currentTotal + adjustment);

    if (tx) return execute(tx);
    return db.transaction(execute);
  }
}

export const inventoryService = new InventoryService();
