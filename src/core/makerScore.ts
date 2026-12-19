/** Compare the maker with every other seat once. Matching outcomes cancel. */
export function makerScore(maker: number, finished: readonly boolean[]) {
  const arrivals = finished.filter(Boolean).length;
  return (finished[maker] ? finished.length : 0) - arrivals;
}
