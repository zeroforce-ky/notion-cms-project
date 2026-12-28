import { connection } from "next/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTaskService } from "@/server/container";

export default async function DashboardPage() {
  // 빌드 시점이 아니라 요청 시점에 DB를 조회한다
  await connection();
  const tasks = await (await getTaskService()).list();
  const doneCount = tasks.filter((task) => task.done).length;

  const stats = [
    { label: "전체", value: tasks.length },
    { label: "진행 중", value: tasks.length - doneCount },
    { label: "완료", value: doneCount },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">개요</h1>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value }) => (
          <Card key={label}>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">{label}</CardTitle>
            </CardHeader>
            <CardContent className="text-3xl font-bold">{value}</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
