"use client";

import * as React from "react";

import { importQuestionsAction } from "@/app/teacher/actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

type ImportState = {
  imported?: number;
  failed?: number;
  errors?: { row: number; message: string }[];
  preview?: { unit: string; difficulty: string; question: string }[];
  error?: string;
};

const initialState: ImportState = {};

export function UploadForm({ tradeId }: { tradeId: string }) {
  const [state, action, isPending] = React.useActionState(
    importQuestionsAction,
    initialState
  );
  const [downloadUrl, setDownloadUrl] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!state.errors?.length) {
      setDownloadUrl(null);
      return;
    }
    const csv = ["row,message", ...state.errors.map((err) => `${err.row},"${err.message}"`)].join(
      "\n"
    );
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    setDownloadUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [state.errors]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Questions (Excel)</CardTitle>
        <CardDescription>
          Use the provided template. Units must already exist for this trade.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form action={action} className="space-y-3" encType="multipart/form-data">
          <input type="hidden" name="trade_id" value={tradeId} />
          <Input name="file" type="file" accept=".xlsx,.xls" required />
          {state.error && <p className="text-sm text-destructive">{state.error}</p>}
          <Button type="submit" disabled={isPending}>
            {isPending ? "Importing..." : "Import Questions"}
          </Button>
        </form>

        <div className="rounded-md border bg-muted/30 p-4 text-sm text-muted-foreground">
          <p>Imported: {state.imported ?? 0}</p>
          <p>Failed: {state.failed ?? 0}</p>
          {downloadUrl && (
            <a className="text-primary underline" href={downloadUrl} download="import-errors.csv">
              Download error report
            </a>
          )}
        </div>

        {state.preview?.length ? (
          <div className="rounded-md border p-4 text-sm">
            <p className="mb-2 font-semibold">Preview (first 5 rows)</p>
            <ul className="space-y-2 text-muted-foreground">
              {state.preview.map((row, index) => (
                <li key={`${row.question}-${index}`}>
                  [{row.unit}] ({row.difficulty}) {row.question}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
