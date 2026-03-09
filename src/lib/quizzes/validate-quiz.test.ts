import { describe, expect, it } from "vitest";

import { validateQuizEligibility } from "@/lib/quizzes/validate-quiz";

describe("validateQuizEligibility", () => {
  it("blocks exhausted attempts and allows valid attempts", () => {
    const base = {
      isActive: true,
      tradeId: "trade-1",
      studentTradeId: "trade-1",
      startsAt: null,
      endsAt: null,
      attemptsAllowed: 1,
      attemptsUsed: 1,
    };

    const blocked = validateQuizEligibility(base);
    expect(blocked.ok).toBe(false);

    const allowed = validateQuizEligibility({
      ...base,
      attemptsUsed: 0,
    });
    expect(allowed.ok).toBe(true);
  });
});
