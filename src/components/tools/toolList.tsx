"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Tool, ToolCategory } from "@/server/dto/tool";
import { ToolCard } from "./toolCard";

interface ToolListProps {
  tools: Tool[];
  categories: readonly ToolCategory[];
}

export function ToolList({ tools, categories }: ToolListProps) {
  const [category, setCategory] = useState<ToolCategory | null>(null);
  const visible = category ? tools.filter((tool) => tool.category === category) : tools;

  return (
    <div className="space-y-4">
      <div role="group" aria-label="카테고리" className="flex flex-wrap gap-2">
        {[null, ...categories].map((value) => (
          <Button
            key={value ?? "all"}
            variant={category === value ? "default" : "outline"}
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
          >
            {value ?? "전체"}
          </Button>
        ))}
      </div>
      {visible.length === 0 ? (
        <p role="status" className="py-12 text-center text-muted-foreground">
          표시할 도구가 없습니다.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((tool) => (
            <li key={tool.id}>
              <ToolCard tool={tool} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
