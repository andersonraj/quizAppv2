"use client";

import * as React from "react";

import { studentRegisterAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

type Department = {
  id: string;
  name: string;
};

type Trade = {
  id: string;
  name: string;
  department_id: string;
};

const initialState: { error?: string } = {};

export function RegisterForm({ departments, trades }: { departments: Department[]; trades: Trade[] }) {
  const [state, action] = React.useActionState(studentRegisterAction, initialState);
  const [departmentId, setDepartmentId] = React.useState("");
  const [tradeId, setTradeId] = React.useState("");

  const filteredTrades = React.useMemo(
    () => trades.filter((trade) => trade.department_id === departmentId),
    [trades, departmentId]
  );

  React.useEffect(() => {
    if (tradeId && !filteredTrades.find((trade) => trade.id === tradeId)) {
      setTradeId("");
    }
  }, [filteredTrades, tradeId]);

  return (
    <Card className="w-full max-w-xl">
      <CardHeader>
        <CardTitle>Student Registration</CardTitle>
        <CardDescription>
          Department and trade selection is locked after registration.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" action={action}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="first_name">First name</Label>
              <Input id="first_name" name="first_name" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="last_name">Last name</Label>
              <Input id="last_name" name="last_name" required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="student_number">Student number</Label>
            <Input id="student_number" name="student_number" required />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" name="email" type="email" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" name="password" type="password" required />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>Department</Label>
              <Select name="department_id" onValueChange={setDepartmentId} value={departmentId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Trade</Label>
              <Select name="trade_id" onValueChange={setTradeId} value={tradeId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select trade" />
                </SelectTrigger>
                <SelectContent>
                  {filteredTrades.map((trade) => (
                    <SelectItem key={trade.id} value={trade.id}>
                      {trade.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {state?.error && (
            <p className="text-sm text-destructive">{state.error}</p>
          )}
          <Button type="submit" className="w-full">
            Create Student Account
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
