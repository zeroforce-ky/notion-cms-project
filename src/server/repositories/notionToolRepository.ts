import type { Client, PageObjectResponse } from "@notionhq/client";
import type { ToolRepository } from "./toolRepository";

const fields = ["이름", "카테고리", "설명", "URL", "평점", "공개"];

export interface NotionQueryClient {
  dataSources: { query: Client["dataSources"]["query"] };
}

type Property = PageObjectResponse["properties"][string];

const plainText = (items: { plain_text: string }[]) => items.map((item) => item.plain_text).join("");

// 타입이 다른 속성은 undefined로 두어 Service의 검증에서 걸러지게 한다
const readValue = (property: Property | undefined) => {
  switch (property?.type) {
    case "title":
      return plainText(property.title);
    case "rich_text":
      return plainText(property.rich_text);
    case "select":
      return property.select?.name ?? null;
    case "url":
      return property.url;
    case "number":
      return property.number;
    default:
      return undefined;
  }
};

const toRecord = ({ id, created_time, properties }: PageObjectResponse) => ({
  id,
  name: readValue(properties["이름"]),
  category: readValue(properties["카테고리"]),
  description: readValue(properties["설명"]),
  url: readValue(properties["URL"]),
  rating: readValue(properties["평점"]),
  createdAt: created_time,
});

export const createNotionToolRepository = (
  client: NotionQueryClient,
  dataSourceId: string,
): ToolRepository => ({
  findPublished: async () => {
    const records: unknown[] = [];
    let cursor: string | undefined;

    do {
      const response = await client.dataSources.query({
        data_source_id: dataSourceId,
        filter_properties: fields,
        filter: { property: "공개", checkbox: { equals: true } },
        start_cursor: cursor,
      });
      for (const result of response.results) {
        if (result.object === "page" && "properties" in result) {
          records.push(toRecord(result as PageObjectResponse));
        }
      }
      cursor = response.has_more ? (response.next_cursor ?? undefined) : undefined;
    } while (cursor);

    return records;
  },
});
