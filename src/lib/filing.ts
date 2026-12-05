export const DID_COUNT = "DID_COUNT";

export function countLine(count: number) {
  const notes = Math.trunc(count);
  if (notes === 1) return "1 note this week";
  return `${notes} notes this week`;
}
