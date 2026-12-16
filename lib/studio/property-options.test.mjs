import { test } from "node:test";
import assert from "node:assert/strict";
import { approvedOption } from "./property-options.ts";

test("maps approved shoe category without adding options", () => {
  assert.equal(approvedOption("Category", "women-shoes", ["Shoes", "Top"]), "Shoes");
  assert.equal(approvedOption("Category", "women-shoes", ["Top"]), undefined);
});
test("extracts verified condition grade without changing disclosures", () => {
  assert.equal(approvedOption("Condition", "Good, light wear in soles", ["Good", "Fair"]), "Good");
  assert.equal(approvedOption("Condition", "Goodness", ["Good"]), undefined);
});
test("does not invent an unknown brand", () => {
  assert.equal(approvedOption("Brand", "", ["Unbranded"]), undefined);
  assert.equal(approvedOption("Brand", "Nike", ["Nike"]), "Nike");
});
