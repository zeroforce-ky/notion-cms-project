import { ExternalLinkIcon, StarIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { Tool } from "@/server/dto/tool";

export function ToolCard({ tool }: { tool: Tool }) {
  return (
    <Card className="h-full">
      <CardHeader className="flex items-start justify-between gap-2">
        <CardTitle className="break-words">{tool.name}</CardTitle>
        <div className="flex shrink-0 gap-1">
          {tool.isNew && <Badge>NEW</Badge>}
          <Badge variant="secondary">{tool.category}</Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-3">
        <p className="text-muted-foreground">{tool.description}</p>
        <p className="flex items-center gap-1">
          <StarIcon className="size-4" aria-hidden />
          {tool.rating === null ? "평점 없음" : `평점 ${tool.rating}`}
        </p>
      </CardContent>
      <CardFooter>
        <a
          href={tool.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${tool.name} 바로가기 (새 탭)`}
          className={buttonVariants({ variant: "outline" })}
        >
          바로가기
          <ExternalLinkIcon aria-hidden />
        </a>
      </CardFooter>
    </Card>
  );
}
