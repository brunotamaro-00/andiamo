import { describe, expect, it } from "vitest";
import { stopNumbers } from "./stop-numbers";

const stop = (id: string, extra = {}) => ({
  id,
  isCandidate: false,
  isFlexMargin: false,
  isLocal: false,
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
    expect([...stopNumbers(stops, null)]).toEqual([["a", 1], ["b", 2], ["c", 3]]);
  });

  it("counts the pseudo-city only in a person view, like the header does", () => {
    const stops = [stop("a"), stop("pititas", { isLocal: true }), stop("b")];
    expect(stopNumbers(stops, "katia").get("b")).toBe(3);
    expect(stopNumbers(stops, null).get("b")).toBe(2);
    expect(stopNumbers(stops, null).has("pititas")).toBe(false);
  });
});
