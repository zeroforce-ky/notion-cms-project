export function readNotionEnv(env: Record<string, string | undefined> = process.env) {
  const { NOTION_TOKEN: token, NOTION_DATA_SOURCE_ID: dataSourceId } = env;

  if (!token || !dataSourceId) {
    const missing = [!token && "NOTION_TOKEN", !dataSourceId && "NOTION_DATA_SOURCE_ID"];
    throw new Error(`환경 변수가 없습니다: ${missing.filter(Boolean).join(", ")}`);
  }
  return { token, dataSourceId };
}
