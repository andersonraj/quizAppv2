"use client";

import * as React from "react";
import { useTransition } from "react";

import { submitAttemptAction } from "@/app/student/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Question = {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  explanation?: string | null;
};

type AttemptPayload = {
  attemptId: string;
  startedAt: string;
  timeLimitMinutes?: number | null;
  shuffleOptions?: boolean;
  questions: Question[];
  initialAnswers: Record<string, string | null>;
};

const OPTIONS = [
  { key: "A", label: "A" },
  { key: "B", label: "B" },
  { key: "C", label: "C" },
  { key: "D", label: "D" },
];

export function QuizAttemptClient({ attempt }: { attempt: AttemptPayload }) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const [answers, setAnswers] = React.useState<Record<string, string | null>>(
    attempt.initialAnswers
  );
  const [isPending, startTransition] = useTransition();

  const total = attempt.questions.length;
  const current = attempt.questions[currentIndex];
  const selected = answers[current?.id] ?? null;

  const [timeLeft, setTimeLeft] = React.useState<number | null>(() => {
    if (!attempt.timeLimitMinutes) return null;
    const start = new Date(attempt.startedAt).getTime();
    return Math.max(0, start + attempt.timeLimitMinutes * 60_000 - Date.now());
  });

  React.useEffect(() => {
    const limit = attempt.timeLimitMinutes;
    if (!limit) return;
    const interval = setInterval(() => {
      const start = new Date(attempt.startedAt).getTime();
      const remaining = Math.max(0, start + limit * 60_000 - Date.now());
      setTimeLeft(remaining);
    }, 1000);
    return () => clearInterval(interval);
  }, [attempt.startedAt, attempt.timeLimitMinutes]);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const getTimeTakenSeconds = () => {
    const start = new Date(attempt.startedAt).getTime();
    return Math.floor((Date.now() - start) / 1000);
  };

  const onSelect = (questionId: string, option: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: option }));
  };

  const onSubmit = () => {
    const payload = attempt.questions
      .map((question) => ({
        questionId: question.id,
        selectedOption: answers[question.id],
      }))
      .filter((answer) => answer.selectedOption) as {
        questionId: string;
        selectedOption: "A" | "B" | "C" | "D";
      }[];

    const formData = new FormData();
    formData.append("attempt_id", attempt.attemptId);
    formData.append("answers", JSON.stringify(payload));
    formData.append("time_taken_seconds", String(getTimeTakenSeconds()));

    startTransition(() => {
      submitAttemptAction({}, formData);
    });
  };

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <CardTitle>
              Question {currentIndex + 1} of {total}
            </CardTitle>
            <CardDescription>Stay focused and review before submitting.</CardDescription>
          </div>
          {timeLeft !== null && (
            <div className="rounded-md border px-3 py-2 text-sm text-muted-foreground">
              Time left: {formatTime(timeLeft)}
            </div>
          )}
        </CardHeader>
      </Card>

      {current && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">{current.question_text}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {(attempt.shuffleOptions ? shuffleOptions(OPTIONS) : OPTIONS).map((option) => {
              const text = current[`option_${option.key.toLowerCase()}` as keyof Question] as string;
              const isSelected = selected === option.key;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => onSelect(current.id, option.key)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left text-sm transition",
                    isSelected
                      ? "border-primary bg-primary/10 text-primary"
                      : "hover:border-primary/40 hover:bg-muted"
                  )}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold">
                    {option.label}
                  </span>
                  <span>{text}</span>
                </button>
              );
            })}
          </CardContent>
        </Card>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
        >
          Previous
        </Button>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={currentIndex === total - 1}
            onClick={() => setCurrentIndex((prev) => Math.min(total - 1, prev + 1))}
          >
            Next
          </Button>
          <Button type="button" onClick={onSubmit} disabled={isPending}>
            Submit Quiz
          </Button>
        </div>
      </div>
    </div>
  );
}

function shuffleOptions(options: typeof OPTIONS) {
  const copy = [...options];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
