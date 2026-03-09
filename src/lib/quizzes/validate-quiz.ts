export type QuizEligibilityInput = {
  isActive: boolean;
  tradeId: string;
  startsAt?: string | null;
  endsAt?: string | null;
  attemptsAllowed: number;
  attemptsUsed: number;
  studentTradeId: string;
  now?: Date;
};

export function validateQuizEligibility(input: QuizEligibilityInput) {
  const now = input.now ?? new Date();
  if (!input.isActive) {
    return { ok: false, reason: "Quiz is inactive" };
  }
  if (input.tradeId !== input.studentTradeId) {
    return { ok: false, reason: "Trade mismatch" };
  }
  if (input.startsAt && now < new Date(input.startsAt)) {
    return { ok: false, reason: "Quiz not started" };
  }
  if (input.endsAt && now > new Date(input.endsAt)) {
    return { ok: false, reason: "Quiz expired" };
  }
  if (input.attemptsAllowed > 0 && input.attemptsUsed >= input.attemptsAllowed) {
    return { ok: false, reason: "No attempts remaining" };
  }
  return { ok: true };
}
