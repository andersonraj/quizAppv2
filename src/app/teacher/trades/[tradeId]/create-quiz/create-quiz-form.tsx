"use client";

import * as React from "react";

import { createQuizAction } from "@/app/teacher/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

type Unit = {
  id: string;
  name: string;
};

const initialState: { error?: string } = {};

export function CreateQuizForm({ tradeId, units }: { tradeId: string; units: Unit[] }) {
  const [state, action] = React.useActionState(createQuizAction, initialState);
  const [selectedUnits, setSelectedUnits] = React.useState<string[]>([]);

  const toggleUnit = (unitId: string) => {
    setSelectedUnits((prev) =>
      prev.includes(unitId) ? prev.filter((id) => id !== unitId) : [...prev, unitId]
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Quiz</CardTitle>
        <CardDescription>Generate a quiz code for students.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          <input type="hidden" name="trade_id" value={tradeId} />
          <input type="hidden" name="unit_ids" value={selectedUnits.join(",")} />

          <div className="space-y-2">
            <Label htmlFor="name">Quiz name (optional)</Label>
            <Input id="name" name="name" placeholder="CTS Electrical Midterm" />
          </div>

          <div className="space-y-2">
            <Label>Units</Label>
            <div className="grid gap-2 md:grid-cols-2">
              {units.map((unit) => (
                <label key={unit.id} className="flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={selectedUnits.includes(unit.id)}
                    onCheckedChange={() => toggleUnit(unit.id)}
                  />
                  {unit.name}
                </label>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="question_count">Number of questions</Label>
              <Input id="question_count" name="question_count" type="number" min={5} defaultValue={10} />
            </div>
            <div className="space-y-2">
              <Label>Difficulty mode</Label>
              <Select name="difficulty_mode" defaultValue="Balanced">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Balanced">Balanced</SelectItem>
                  <SelectItem value="Exam">Exam Mode (30/40/30)</SelectItem>
                  <SelectItem value="Easy">Easy</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="time_limit_minutes">Time limit (minutes)</Label>
              <Input id="time_limit_minutes" name="time_limit_minutes" type="number" min={0} defaultValue={30} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="attempts_allowed">Attempts allowed (0 = unlimited)</Label>
              <Input id="attempts_allowed" name="attempts_allowed" type="number" min={0} defaultValue={1} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="starts_at">Start date/time</Label>
              <Input id="starts_at" name="starts_at" type="datetime-local" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ends_at">End date/time</Label>
              <Input id="ends_at" name="ends_at" type="datetime-local" />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex items-center justify-between rounded-md border p-3 text-sm">
              Shuffle questions
              <Switch name="shuffle_questions" />
            </label>
            <label className="flex items-center justify-between rounded-md border p-3 text-sm">
              Shuffle options
              <Switch name="shuffle_options" />
            </label>
            <label className="flex items-center justify-between rounded-md border p-3 text-sm">
              Show explanations after submit
              <Switch name="show_explanations" />
            </label>
          </div>

          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

          <Button type="submit">Create Quiz</Button>
        </form>
      </CardContent>
    </Card>
  );
}
