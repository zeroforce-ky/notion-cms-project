import { z } from "zod";

export const toolCategories = ["챗봇", "코딩", "이미지", "영상", "생산성"] as const;

const text = z.string().trim().min(1);

export const toolSchema = z.object({
  id: text,
  name: text,
  category: z.enum(toolCategories),
  description: text,
  // javascript: 같은 주소가 링크가 되지 않도록 웹 주소만 허용한다
  url: z.url({ protocol: /^https?$/ }),
  rating: z.number().min(1).max(5).nullable(),
  createdAt: z.iso.datetime(),
});

export type Tool = z.infer<typeof toolSchema> & { isNew: boolean };
export type ToolCategory = Tool["category"];
