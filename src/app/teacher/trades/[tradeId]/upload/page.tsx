import Link from "next/link";

import { UploadForm } from "@/app/teacher/trades/[tradeId]/upload/upload-form";
import { Button } from "@/components/ui/button";

export default async function UploadPage({
  params,
}: {
  params: { tradeId: string } | Promise<{ tradeId: string }>;
}) {
  const resolvedParams = await params;
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Upload Questions</h1>
          <p className="text-sm text-muted-foreground">Import questions via Excel.</p>
        </div>
        <Button asChild variant="outline">
          <Link href="/templates/questions-template.xlsx">Download template</Link>
        </Button>
      </div>

      <UploadForm tradeId={resolvedParams.tradeId} />
    </div>
  );
}
