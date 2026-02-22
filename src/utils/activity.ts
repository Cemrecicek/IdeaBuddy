export function getDaysInactive(updatedAt: number) {
  const diff = Date.now() - updatedAt;
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}
