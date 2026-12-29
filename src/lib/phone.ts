/** Turns 0712..., +254 712... or 712... into 254712..., the form M-Pesa needs. Null when it is not a Kenyan mobile. */
export function toKenyanPhone(input: string): string | null {
  const digits = input.replace(/[\s()+-]/g, "");
  const match = /^(?:254|0)?([17]\d{8})$/.exec(digits);
  return match ? `254${match[1]}` : null;
}
