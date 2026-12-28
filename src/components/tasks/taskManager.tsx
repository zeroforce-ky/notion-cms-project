"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { apiRequest } from "@/lib/apiClient";
import { cn } from "@/lib/utils";
import type { TaskDto } from "@/server/dto/task";

export function TaskManager({ tasks }: { tasks: TaskDto[] }) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [editing, setEditing] = useState<{ id: number; title: string } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshing, startTransition] = useTransition();
  const isBusy = isSaving || isRefreshing;

  // 요청 후 서버 컴포넌트를 다시 렌더링해 목록을 갱신한다
  async function mutate(url: string, method: string, body?: unknown) {
    setIsSaving(true);
    try {
      await apiRequest(url, method, body);
      startTransition(() => router.refresh());
      return true;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "요청에 실패했습니다.");
      return false;
    } finally {
      setIsSaving(false);
    }
  }

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    if (await mutate("/api/tasks", "POST", { title })) {
      setTitle("");
    }
  }

  async function handleRename(event: FormEvent) {
    event.preventDefault();
    if (!editing) {
      return;
    }
    if (await mutate(`/api/tasks/${editing.id}`, "PATCH", { title: editing.title })) {
      setEditing(null);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleCreate} className="flex gap-2">
        <Input
          aria-label="새 할 일"
          placeholder="새 할 일"
          maxLength={200}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <Button type="submit" disabled={isBusy || !title.trim()}>
          추가
        </Button>
      </form>

      {tasks.length === 0 && (
        <p className="text-sm text-muted-foreground">아직 할 일이 없습니다.</p>
      )}

      <ul className="divide-y">
        {tasks.map((task) => (
          <li key={task.id} className="flex items-center gap-3 py-2">
            <Checkbox
              aria-label={`${task.title} 완료`}
              checked={task.done}
              disabled={isBusy}
              onCheckedChange={(done) => mutate(`/api/tasks/${task.id}`, "PATCH", { done })}
            />
            {editing?.id === task.id ? (
              <form onSubmit={handleRename} className="flex flex-1 gap-2">
                <Input
                  autoFocus
                  aria-label="제목 수정"
                  maxLength={200}
                  value={editing.title}
                  onChange={(event) => setEditing({ id: task.id, title: event.target.value })}
                />
                <Button type="submit" disabled={isBusy || !editing.title.trim()}>
                  저장
                </Button>
                <Button type="button" variant="ghost" onClick={() => setEditing(null)}>
                  취소
                </Button>
              </form>
            ) : (
              <>
                <span
                  className={cn(
                    "flex-1 break-all",
                    task.done && "text-muted-foreground line-through",
                  )}
                >
                  {task.title}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${task.title} 수정`}
                  disabled={isBusy}
                  onClick={() => setEditing({ id: task.id, title: task.title })}
                >
                  <PencilIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`${task.title} 삭제`}
                  disabled={isBusy}
                  onClick={() => mutate(`/api/tasks/${task.id}`, "DELETE")}
                >
                  <Trash2Icon />
                </Button>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
