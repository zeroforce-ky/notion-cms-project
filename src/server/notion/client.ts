import "server-only";
import { Client } from "@notionhq/client";

export const createNotionClient = (token: string) =>
  new Client({ auth: token, notionVersion: "2026-12-01" });
