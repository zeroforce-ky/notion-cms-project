import Link from "next/link";
import { ThemeToggle } from "./themeToggle";

export function Header() {
  return (
    <header className="flex h-14 items-center justify-between border-b px-4">
      <Link href="/" className="font-semibold">
        AI 도구 큐레이션
      </Link>
      <ThemeToggle />
    </header>
  );
}
