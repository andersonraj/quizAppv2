import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createTradeAction, createUnitAction } from "@/app/admin/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default async function MasterDataPage() {
  const supabase = await createSupabaseServerClient();
  const { data: departments } = await supabase.from("departments").select("id, name");
  const { data: trades } = await supabase.from("trades").select("id, name, department_id");
  const { data: units } = await supabase.from("units").select("id, name, trade_id, order_index");

  return (
    <div className="grid gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Create Trade</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={createTradeAction as unknown as string}
            className="grid gap-4 md:grid-cols-4"
          >
            <div className="space-y-2">
              <Label>Department</Label>
              <select
                name="department_id"
                className="rounded-md border px-3 py-2 text-sm"
              >
                {departments?.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Trade name</Label>
              <Input name="name" required />
            </div>
            <div className="space-y-2">
              <Label>Slug</Label>
              <Input name="slug" required />
            </div>
            <Button type="submit" className="self-end">
              Add Trade
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Create Unit</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={createUnitAction as unknown as string}
            className="grid gap-4 md:grid-cols-4"
          >
            <div className="space-y-2">
              <Label>Trade</Label>
              <select name="trade_id" className="rounded-md border px-3 py-2 text-sm">
                {trades?.map((trade) => (
                  <option key={trade.id} value={trade.id}>
                    {trade.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label>Unit name</Label>
              <Input name="name" required />
            </div>
            <div className="space-y-2">
              <Label>Order</Label>
              <Input name="order_index" type="number" defaultValue={1} />
            </div>
            <Button type="submit" className="self-end">
              Add Unit
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Trades</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Trade</TableHead>
                <TableHead>Department</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {trades?.map((trade) => {
                const dept = departments?.find((d) => d.id === trade.department_id);
                return (
                  <TableRow key={trade.id}>
                    <TableCell>{trade.name}</TableCell>
                    <TableCell>{dept?.name}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Units</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Unit</TableHead>
                <TableHead>Trade</TableHead>
                <TableHead>Order</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {units?.map((unit) => {
                const trade = trades?.find((t) => t.id === unit.trade_id);
                return (
                  <TableRow key={unit.id}>
                    <TableCell>{unit.name}</TableCell>
                    <TableCell>{trade?.name}</TableCell>
                    <TableCell>{unit.order_index}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
