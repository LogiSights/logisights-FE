import { expect, it } from "vitest";
import { destinationOf } from "./labels";

it("names the city once", () => {
  expect(destinationOf({ destinationAddress: "Moi Avenue", city: "MOMBASA" })).toBe("Moi Avenue, Mombasa");
  expect(destinationOf({ destinationAddress: "Links Road, Mombasa", city: "MOMBASA" })).toBe(
    "Links Road, Mombasa"
  );
});
