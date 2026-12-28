"use client";

import { Button } from "@/components/ui/button";

export default function DashboardError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className="space-y-3">
      <p>화면을 불러오지 못했습니다.</p>
      <Button onClick={() => retry()}>다시 시도</Button>
    </div>
  );
}
