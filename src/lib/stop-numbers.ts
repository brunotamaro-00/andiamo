/**
 * Position shown on each stop of the itinerary, by id. Only the stops the
 * header counts get a number, so the last one matches "N paradas": a tentative
 * stop or a flex margin is left out instead of pushing everyone else down.
 */
export function stopNumbers(
  stops: { id: string; isCandidate: boolean; isFlexMargin: boolean }[],
): Map<string, number> {
  const numbers = new Map<string, number>();
  for (const s of stops) {
    if (s.isCandidate || s.isFlexMargin) continue;
    numbers.set(s.id, numbers.size + 1);
  }
  return numbers;
}
