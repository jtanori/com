import { test } from "../helpers/legal-app";
import { cartSessionChecks } from "./helpers/cart-session";

test.use({ cartCurrency: "MXN" });
cartSessionChecks("MXN");
