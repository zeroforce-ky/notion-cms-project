"use client";

import { Button } from "@/components/ui/button";

export default function ToolsError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <p role="alert">도구 목록을 불러오지 못했습니다.</p>
      <Button onClick={() => retry()}>다시 시도</Button>
    </main>
  );
}
