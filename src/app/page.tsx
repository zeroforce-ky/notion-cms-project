import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-3xl font-bold">Next.js Starter Kit</h1>
      <p className="max-w-md text-muted-foreground">
        shadcn/ui, Drizzle ORM, 레이어드 아키텍처가 준비된 시작 템플릿입니다.
      </p>
      <Link href="/dashboard" className={buttonVariants()}>
        대시보드 열기
      </Link>
    </main>
  );
}
