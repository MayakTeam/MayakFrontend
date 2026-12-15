import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ReportForm } from "@/components/ReportForm";
import { ReportList } from "@/components/ReportList";

function parseReportIdParam(raw: string | null): number | null {
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function ReportsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedReportId, setSelectedReportId] = useState<number | null>(() =>
    parseReportIdParam(searchParams.get("reportId")),
  );

  const handleSelectReport = (reportId: number) => {
    setSelectedReportId(reportId);
    if (searchParams.has("reportId")) {
      setSearchParams({}, { replace: true });
    }
  };

  const handleCreateNew = () => {
    setSelectedReportId(null);
    if (searchParams.has("reportId")) {
      setSearchParams({}, { replace: true });
    }
  };

  return (
    <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-[1fr_2fr]">
      <ReportList
        selectedReportId={selectedReportId}
        onSelectReport={handleSelectReport}
        onCreateNew={handleCreateNew}
      />
      <ReportForm
        selectedReportId={selectedReportId}
        onSelectReport={handleSelectReport}
        onResetToNew={handleCreateNew}
      />
    </div>
  );
}
