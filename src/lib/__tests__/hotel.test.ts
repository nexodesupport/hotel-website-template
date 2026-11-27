import { describe, it, expect } from "vitest";
import { nightsBetween, quote } from "../hotel";

describe("pricing", () => {
  it("counts nights between dates", () => {
    expect(nightsBetween("2026-11-01", "2026-11-04")).toBe(3);
  });
  it("checkout before checkin is 0 nights", () => {
    expect(nightsBetween("2026-11-04", "2026-11-01")).toBe(0);
  });
  it("adds 10% tax and $25 service fee", () => {
    expect(quote(280, 3)).toEqual({ nights: 3, subtotal: 840, tax: 84, fee: 25, total: 949 });
  });
  it("no fee when no nights", () => {
    expect(quote(280, 0).total).toBe(0);
  });
});
