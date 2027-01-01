import { describe, expect, it } from "vitest";
import { stopNumbers } from "./stop-numbers";

const stop = (id: string, extra = {}) => ({
  id,
  isCandidate: false,
  isFlexMargin: false,
  ...extra,
});

describe("stopNumbers", () => {
  it("numbers the confirmed stops in a row, skipping tentative and flex ones", () => {
    const stops = [
      stop("a"),
      stop("maybe", { isCandidate: true }),
      stop("b"),
      stop("flex", { isFlexMargin: true }),
      stop("c"),
    ];
    expect([...stopNumbers(stops)]).toEqual([["a", 1], ["b", 2], ["c", 3]]);
  });
});
