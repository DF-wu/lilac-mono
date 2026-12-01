import { expect, test } from "bun:test";
import { messageSpeechText, speechText } from "../src/speech-text";

test("speaks formatted prose and link labels without sending destinations or blocks", () => {
  const message = [
    "# 明日行程",
    "先去**車站**，再看[市區地圖](https://example.test/private)。",
    "- 帶傘\n- 使用 `--fast`",
    "```sh\nprivate-command\n```",
    "| Key | Value |\n| --- | --- |\n| internal-row | data |",
    "![photo](https://example.test/image)",
  ].join("\n\n");
  expect(speechText(message)).toBe("明日行程\n\n先去車站，再看市區地圖。\n\n帶傘\n\n使用 --fast");
});

test("omits block-only messages and nonfinal assistant text", () => {
  expect(
    messageSpeechText([
      {
        id: "code",
        role: "user",
        parts: [{ type: "text", text: "```\nprivate\n```\n\n<details>hidden</details>" }],
      },
      {
        id: "commentary",
        role: "assistant",
        metadata: { phase: "commentary" },
        parts: [{ type: "text", text: "Working notes" }],
      },
      {
        id: "partial",
        role: "assistant",
        metadata: { incomplete: true },
        parts: [{ type: "text", text: "Still streaming" }],
      },
      {
        id: "reply",
        role: "assistant",
        parts: [{ type: "text", text: "Visible reply." }],
      },
    ]),
  ).toBe("Visible reply.");
});

test("keeps text runs separated around activity without sending its content", () => {
  expect(
    messageSpeechText([
      {
        id: "mixed",
        role: "assistant",
        parts: [
          { type: "text", text: "Find the " },
          { type: "text", text: "report" },
          {
            type: "data-activity",
            id: "activity",
            data: {
              kind: "tool",
              label: "Private tool",
              state: "complete",
              output: "Private data",
            },
          },
          { type: "text", text: "Revenue rose." },
        ],
      },
    ]),
  ).toBe("Find the report\n\nRevenue rose.");
});
