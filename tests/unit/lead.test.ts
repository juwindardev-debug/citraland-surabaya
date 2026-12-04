import { describe, it, expect } from "vitest";
import {
  canTransitionLead,
  nextLeadStatuses,
  isLeadStatus,
  canonicalize,
  hashPayload,
  formatSlotWib,
  isUpcoming,
  visitStatusLabel,
  isActiveVisitStatus,
} from "@/lib/domain/lead";

describe("lead status transitions", () => {
  it("new → contacted/lost", () => {
    expect(nextLeadStatuses("new").sort()).toEqual(["contacted", "lost"]);
    expect(canTransitionLead("new", "contacted")).toBe(true);
  });
  it("won is terminal; lost can reopen to new", () => {
    expect(nextLeadStatuses("won")).toEqual([]);
    expect(canTransitionLead("lost", "new")).toBe(true);
  });
  it("isLeadStatus narrows", () => {
    expect(isLeadStatus("negotiating")).toBe(true);
    expect(isLeadStatus("x")).toBe(false);
  });
});

describe("canonicalize + hashPayload (idempotency)", () => {
  it("canonicalize is key-order independent", () => {
    expect(canonicalize({ b: 2, a: 1 })).toBe(canonicalize({ a: 1, b: 2 }));
  });
  it("hash is stable for same content, differs for different content", () => {
    expect(hashPayload({ a: 1, b: 2 })).toBe(hashPayload({ b: 2, a: 1 }));
    expect(hashPayload({ a: 1 })).not.toBe(hashPayload({ a: 2 }));
  });
});

describe("slot formatting (Asia/Jakarta)", () => {
  it("formats a WIB window string", () => {
    const start = new Date("2026-03-10T03:00:00.000Z"); // 10:00 WIB
    const end = new Date("2026-03-10T04:00:00.000Z"); // 11:00 WIB
    const s = formatSlotWib(start, end);
    expect(s).toMatch(/WIB/);
    expect(s).toMatch(/10[:.]00/);
    expect(s).toMatch(/11[:.]00/);
  });
  it("isUpcoming compares to now", () => {
    expect(isUpcoming(new Date(Date.now() + 3600_000))).toBe(true);
    expect(isUpcoming(new Date(Date.now() - 3600_000))).toBe(false);
  });
});

describe("visit status labels", () => {
  it("labels scheduled as Terjadwal, rescheduled when moved", () => {
    expect(visitStatusLabel("scheduled")).toBe("Terjadwal");
    expect(visitStatusLabel("scheduled", new Date())).toBe("Dijadwalkan ulang");
    expect(visitStatusLabel("confirmed")).toBe("Terkonfirmasi");
    expect(visitStatusLabel("cancelled")).toBe("Dibatalkan");
    expect(visitStatusLabel("completed")).toBe("Selesai");
  });
  it("active status helper", () => {
    expect(isActiveVisitStatus("scheduled")).toBe(true);
    expect(isActiveVisitStatus("confirmed")).toBe(true);
    expect(isActiveVisitStatus("cancelled")).toBe(false);
  });
});
