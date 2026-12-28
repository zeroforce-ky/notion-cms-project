import { Skeleton } from "@/components/ui/skeleton";

export default function ToolsLoading() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 p-4 md:p-8">
      <p role="status" className="sr-only">
        불러오는 중
      </p>
      <Skeleton className="h-8 w-40" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-48" />
        ))}
      </div>
    </main>
  );
}
