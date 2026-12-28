import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-3xl font-bold">AI 도구 큐레이션</h1>
      <p className="max-w-md text-muted-foreground">
        쓸 만한 AI 도구를 카테고리별로 모아 봅니다.
      </p>
      <Link href="/tools" className={buttonVariants()}>
        도구 둘러보기
      </Link>
    </main>
  );
}
