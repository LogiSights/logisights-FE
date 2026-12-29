import { describe, expect, it } from "vitest";
import { toKenyanPhone } from "./phone";

describe("toKenyanPhone", () => {
  it.each(["0712345678", "+254 712 345 678", "254712345678", "712345678", "0712-345-678"])(
    "normalizes %s",
    (input) => expect(toKenyanPhone(input)).toBe("254712345678")
  );

  it("accepts the newer 01 numbers", () => {
    expect(toKenyanPhone("0110345678")).toBe("254110345678");
  });

  it.each(["", "12345", "0812345678", "07123456789", "+255712345678", "phone"])("rejects %s", (input) =>
    expect(toKenyanPhone(input)).toBeNull()
  );
});
