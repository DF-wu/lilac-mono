import type { DisplayMessage } from "@stanley2058/lilac-client-protocol";
import type { Root, RootContent } from "mdast";
import remarkCjkFriendly from "remark-cjk-friendly/parseOnly";
import remarkCjkFriendlyGfmStrikethrough from "remark-cjk-friendly-gfm-strikethrough";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkParse from "remark-parse";
import { unified } from "unified";

const markdown = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkCjkFriendly)
  .use(remarkCjkFriendlyGfmStrikethrough)
  .use(remarkMath);

export function hasSpeechText(message: DisplayMessage): boolean {
  return (
    message.role !== "system" &&
    !message.metadata?.incomplete &&
    message.metadata?.phase !== "commentary" &&
    !message.parts.some((part) => part.type === "data-workflow") &&
    message.parts.some((part) => part.type === "text" && !!part.text.trim())
  );
}

export function messageSpeechText(messages: readonly DisplayMessage[]): string {
  return messages.filter(hasSpeechText).flatMap(spokenRuns).filter(Boolean).join("\n\n");
}

function spokenRuns(message: DisplayMessage): string[] {
  const runs: string[] = [];
  let source = "";
  for (const part of message.parts) {
    if (part.type === "text") {
      source += part.text;
      continue;
    }
    if (!source) continue;
    runs.push(speechText(source));
    source = "";
  }
  if (source) runs.push(speechText(source));
  return runs;
}

export function speechText(source: string): string {
  return spoken(markdown.parse(source)).trim();
}

function spoken(node: Root | RootContent): string {
  switch (node.type) {
    case "text":
    case "inlineCode":
      return node.value;
    case "break":
      return "\n";
    case "root":
    case "blockquote":
    case "list":
    case "listItem":
      return node.children.map(spoken).filter(Boolean).join("\n\n");
    case "paragraph":
    case "heading":
    case "emphasis":
    case "strong":
    case "delete":
    case "link":
    case "linkReference":
      return node.children.map(spoken).join("");
    default:
      return "";
  }
}
