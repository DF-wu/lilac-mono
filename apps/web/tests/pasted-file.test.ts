import { expect, test } from "bun:test";
import {
  namePastedImage,
  PASTED_TEXT_ATTACHMENT_MIN_LENGTH,
  PASTED_TEXT_FILENAME,
  pastedTextFile,
} from "../src/pasted-file";

test.each([
  ["image/png", "pasted-image.png"],
  ["image/jpeg", "pasted-image.jpg"],
  ["image/gif", "pasted-image.gif"],
  ["image/webp", "pasted-image.webp"],
  ["image/avif", "pasted-image.avif"],
  ["image/svg+xml", "pasted-image.svg"],
  ["image/x-example", "pasted-image"],
])("names an unnamed %s paste without changing its contents", async (type, name) => {
  const bytes = new Uint8Array([0, 1, 127, 255]);
  const file = new File([bytes], "", { type, lastModified: 1234 });
  const named = namePastedImage(file);
  expect(named.name).toBe(name);
  expect(named.type).toBe(type);
  expect(named.lastModified).toBe(file.lastModified);
  expect(new Uint8Array(await named.arrayBuffer())).toEqual(bytes);
});

test("preserves named images and non-image files", () => {
  for (const file of [
    new File(["image"], "Screenshot.png", { type: "image/png" }),
    new File(["text"], "", { type: "text/plain" }),
  ]) {
    expect(namePastedImage(file)).toBe(file);
  }
});

test("applies the 4096 UTF-16 code-unit cutoff for pasted text files", () => {
  expect(PASTED_TEXT_ATTACHMENT_MIN_LENGTH).toBe(4096);
  expect(pastedTextFile("")).toBeUndefined();
  expect(pastedTextFile("a".repeat(4095))).toBeUndefined();
  expect(pastedTextFile("😀".repeat(2047) + "a")).toBeUndefined();

  const exactAscii = pastedTextFile("a".repeat(4096));
  expect(exactAscii).toBeInstanceOf(File);
  expect(exactAscii?.name).toBe(PASTED_TEXT_FILENAME);
  expect(exactAscii?.type.split(";")[0]).toBe("text/plain");

  // 2048 surrogate pairs = 4096 UTF-16 code units.
  const exactEmoji = pastedTextFile("😀".repeat(2048));
  expect(exactEmoji).toBeInstanceOf(File);
  expect(exactEmoji?.name).toBe("pasted-text.txt");
  expect(exactEmoji?.type.split(";")[0]).toBe("text/plain");
});

test("preserves exact UTF-8 bytes, Unicode, and whitespace without trimming or normalizing", async () => {
  const prefix = "  \tLeading\r\nCafé e\u0301 日本語 🚀\rLine\n\n";
  const suffix = "\ttrailing  \r\n";
  const text = prefix + "x".repeat(4096) + suffix;
  const file = pastedTextFile(text);
  expect(file).toBeInstanceOf(File);
  expect(file!.name).toBe("pasted-text.txt");
  expect(file!.type.split(";")[0]).toBe("text/plain");
  expect(await file!.text()).toBe(text);
  expect(new Uint8Array(await file!.arrayBuffer())).toEqual(new TextEncoder().encode(text));
});

test("uses a custom cutoff and accepts zero to disable text attachments", () => {
  expect(pastedTextFile("😀a", 4)).toBeUndefined();
  expect(pastedTextFile("😀ab", 4)?.name).toBe("pasted-text.txt");
  expect(pastedTextFile("a".repeat(8192), 0)).toBeUndefined();
});
