/** 1299 -> "₹1,299" (Indian grouping). */
export function inr(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}
