import { describe, expect, it } from "vitest";
import { readDeliveryFreeze, thawProblem } from "../../scripts/contact-delivery-freeze";

describe("Unit: delivery freeze thaw guard", () => {
  it("reads the stored freeze and generation", () => {
    expect(readDeliveryFreeze(undefined)).toEqual({ frozen: false, generation: null });
    expect(
      readDeliveryFreeze({
        "contact.deliveryFreeze": true,
        "contact.deliveryFreezeGeneration": "generation-1",
      }),
    ).toEqual({ frozen: true, generation: "generation-1" });
  });

  it("refuses a thaw with no freeze or no generation", () => {
    expect(thawProblem(readDeliveryFreeze(undefined), "generation-1")).toMatch(/not frozen/);
    expect(thawProblem({ frozen: true, generation: null }, "generation-1")).toMatch(
      /no generation/,
    );
  });

  it("refuses a stale generation after a newer rollback", () => {
    expect(thawProblem({ frozen: true, generation: "generation-2" }, "generation-1")).toMatch(
      /generation changed/,
    );
    expect(thawProblem({ frozen: true, generation: "generation-1" }, "generation-1")).toBeNull();
  });
});
