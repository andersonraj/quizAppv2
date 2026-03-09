"use client";

import * as React from "react";

import { startPracticeAttemptAction } from "@/app/student/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Unit = {
  id: string;
  name: string;
};

const initialState: { error?: string } = {};

export function PracticeForm({
  units,
  initialUnitId,
}: {
  units: Unit[];
  initialUnitId?: string;
}) {
  const [state, action] = React.useActionState(startPracticeAttemptAction, initialState);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Practice by Unit</CardTitle>
        <CardDescription>Choose a unit and set your practice options.</CardDescription>
      </CardHeader>
      <CardContent>
        <form action={action} className="space-y-4">
          <div className="space-y-2">
            <Label>Unit</Label>
            <Select name="unit_id" defaultValue={initialUnitId}>
              <SelectTrigger>
                <SelectValue placeholder="Select unit" />
              </SelectTrigger>
              <SelectContent>
                {units.map((unit) => (
                  <SelectItem key={unit.id} value={unit.id}>
                    {unit.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Number of questions</Label>
              <Input name="question_count" type="number" min={5} defaultValue={10} />
            </div>
            <div className="space-y-2">
              <Label>Difficulty</Label>
              <Select name="difficulty" defaultValue="Balanced">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Balanced">Balanced</SelectItem>
                  <SelectItem value="Easy">Easy</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Hard">Hard</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {state?.error && <p className="text-sm text-destructive">{state.error}</p>}

          <Button type="submit">Start Practice</Button>
        </form>
      </CardContent>
    </Card>
  );
}
