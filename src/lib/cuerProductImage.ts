export function hasProductImage(imageUrl: string | undefined): boolean {
  return Boolean(imageUrl?.trim());
}
