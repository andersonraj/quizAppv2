"use client";

import * as React from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type ReviewItem = {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  selected_option: "A" | "B" | "C" | "D" | null;
  explanation?: string | null;
};

type ResultsPayload = {
  score: number;
  total: number;
  timeTakenSeconds: number | null;
  review: ReviewItem[];
  showExplanations: boolean;
};

export function ResultsClient({ results }: { results: ResultsPayload }) {
  const [showWrongOnly, setShowWrongOnly] = React.useState(false);

  const filtered = showWrongOnly
    ? results.review.filter((item) => item.selected_option !== item.correct_option)
    : results.review;

  const accuracy = results.total ? Math.round((results.score / results.total) * 100) : 0;

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Results</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-6 text-sm text-muted-foreground">
          <div>
            <p className="text-lg font-semibold text-foreground">
              {results.score}/{results.total}
            </p>
            <p>Score</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">{accuracy}%</p>
            <p>Accuracy</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-foreground">
              {results.timeTakenSeconds ?? 0}s
            </p>
            <p>Time taken</p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Review Answers</h2>
        <Button variant="outline" onClick={() => setShowWrongOnly((prev) => !prev)}>
          {showWrongOnly ? "Show All" : "Show Wrong Only"}
        </Button>
      </div>

      <div className="grid gap-4">
        {filtered.map((item) => (
          <Card key={item.id}>
            <CardContent className="space-y-3 pt-6 text-sm">
              <p className="font-medium text-foreground">{item.question_text}</p>
              {(["A", "B", "C", "D"] as const).map((optionKey) => {
                const key = `option_${optionKey.toLowerCase()}` as keyof ReviewItem;
                const text = item[key] as string;
                const isCorrect = optionKey === item.correct_option;
                const isSelected = optionKey === item.selected_option;
                return (
                  <div
                    key={optionKey}
                    className={cn(
                      "rounded-md border px-3 py-2",
                      isCorrect && "border-emerald-400 bg-emerald-50",
                      isSelected && !isCorrect && "border-rose-400 bg-rose-50"
                    )}
                  >
                    <span className="mr-2 font-semibold">{optionKey}.</span>
                    {text}
                  </div>
                );
              })}
              {results.showExplanations && item.explanation && (
                <p className="text-muted-foreground">Explanation: {item.explanation}</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
