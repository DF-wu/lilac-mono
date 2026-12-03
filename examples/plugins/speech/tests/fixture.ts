import fs from "node:fs/promises";
import path from "node:path";

// One signed 16-bit PCM sample at 8 kHz.
export const wave = Buffer.from(
  "UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==",
  "base64",
);

export async function installPlugin(dataDir: string) {
  const install = path.join(dataDir, "plugins", "speech");
  await fs.mkdir(path.join(install, "dist"), { recursive: true });
  for (const file of ["package.json", "dist/index.js"]) {
    await fs.copyFile(new URL("../" + file, import.meta.url), path.join(install, file));
  }
  return path.join(install, "dist", "index.js");
}
