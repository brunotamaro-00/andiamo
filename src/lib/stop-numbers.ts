import { countsTowardTripStats, type PersonView } from "./person";

/**
 * Position shown on each stop of the itinerary, by id. Only the stops the
 * header counts get a number, so the last one matches "N paradas": a tentative
 * stop, a flex margin or (in the "Ambos" view) the parallel pseudo-city are
 * left out instead of pushing everyone else down.
 */
export function stopNumbers(
  stops: { id: string; isCandidate: boolean; isFlexMargin: boolean; isLocal: boolean }[],
  viewer: PersonView,
): Map<string, number> {
  const numbers = new Map<string, number>();
  for (const s of stops) {
    if (s.isCandidate || s.isFlexMargin || !countsTowardTripStats(s, viewer)) continue;
    numbers.set(s.id, numbers.size + 1);
  }
  return numbers;
}
