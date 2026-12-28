import type { Metadata } from "next";
import { ToolList } from "@/components/tools/toolList";
import { getToolService } from "@/server/container";
import { toolCategories } from "@/server/dto/tool";

export const metadata: Metadata = { title: "도구 목록 | AI 도구 큐레이션" };

// Notion 수정 사항은 약 5분 뒤 반영된다
export const revalidate = 300;

export default async function ToolsPage() {
  const tools = await getToolService().list();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 p-4 md:p-8">
      <h1 className="text-2xl font-bold">AI 도구 목록</h1>
      <ToolList tools={tools} categories={toolCategories} />
    </main>
  );
}
