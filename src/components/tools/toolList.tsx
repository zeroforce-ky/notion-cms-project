"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { filterTools, type ToolSort } from "@/lib/filterTools";
import type { Tool, ToolCategory } from "@/server/dto/tool";
import { ToolCard } from "./toolCard";

interface ToolListProps {
  tools: Tool[];
  categories: readonly ToolCategory[];
}

export function ToolList({ tools, categories }: ToolListProps) {
  const [category, setCategory] = useState<ToolCategory | null>(null);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<ToolSort>("rating");
  const visible = filterTools(tools, { query, category, sort });

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          type="search"
          aria-label="이름과 설명 검색"
          placeholder="이름이나 설명으로 검색"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <select
          aria-label="정렬"
          value={sort}
          onChange={(event) => setSort(event.target.value as ToolSort)}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
        >
          <option value="rating">평점순</option>
          <option value="name">이름순</option>
        </select>
      </div>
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
