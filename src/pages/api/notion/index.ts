import { Client } from '@notionhq/client';
import { NotionToMarkdown } from "notion-to-md";

const notion = new Client({ auth: import.meta.env.NOTION_API_KEY });

export const getPage = async (pageId: string) => {
  const response = await notion.pages.retrieve({ page_id: pageId });
  return response;
};

export const getBlocks = async (blockId : string) => {
  const response = await notion.blocks.children.list({
    block_id: blockId,
    page_size: 50,
  });
  return response;
}

export const getMarkdown = async (blockId : string) => {
  const n2m = new NotionToMarkdown({ notionClient: notion });
  const mdblocks = await n2m.pageToMarkdown(blockId);
  const mdString = n2m.toMarkdownString(mdblocks);
  return mdString;
}