export function buildCartKey(productId: string, sizeLabel: string, optionIds: string[]) {
  return [productId, sizeLabel, [...optionIds].sort().join("+")].join("|");
}
