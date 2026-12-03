import { basename, extname } from "node:path";

export const speechFormats = ["mp3", "wav", "opus", "aac", "flac"] as const;
type SpeechFormat = (typeof speechFormats)[number];

export const audioFiles = {
  mp3: { ext: "mp3", mime: "audio/mpeg", aliases: ["audio/mp3", "audio/x-mp3"] },
  wav: { ext: "wav", mime: "audio/wav", aliases: ["audio/x-wav", "audio/wave", "audio/vnd.wave"] },
  opus: { ext: "ogg", mime: "audio/ogg", aliases: ["audio/opus", "application/ogg"] },
  aac: { ext: "aac", mime: "audio/aac", aliases: ["audio/aacp", "audio/x-aac"] },
  flac: { ext: "flac", mime: "audio/flac", aliases: ["audio/x-flac"] },
} satisfies Record<SpeechFormat, { ext: string; mime: string; aliases: string[] }>;

// Identify containers, including common browser recordings, without decoding the audio.
function container(bytes: Uint8Array): string | undefined {
  const header = Buffer.from(bytes.buffer, bytes.byteOffset, Math.min(bytes.length, 320));
  const marker = header.toString("latin1", 0, 4);
  if (marker === "OggS") {
    const firstPacket = 27 + (header[26] ?? 0);
    return header.toString("latin1", firstPacket, firstPacket + 8) === "OpusHead" ? "opus" : "ogg";
  }
  if (
    ["RIFF", "RF64", "BW64", "RIFX"].includes(marker) &&
    header.toString("latin1", 8, 12) === "WAVE"
  )
    return "wav";
  if (marker === "fLaC") return "flac";
  if (marker === "ADIF") return "aac";
  if (header.length >= 7 && header[0] === 0xff && ((header[1] ?? 0) & 0xf6) === 0xf0) return "aac";
  if (header.length >= 10 && header.toString("latin1", 0, 3) === "ID3") return "mp3";
  const sync = header[1] ?? 0;
  if (
    header.length >= 4 &&
    header[0] === 0xff &&
    (sync & 0xe0) === 0xe0 &&
    (sync & 0x18) !== 0x08 &&
    (sync & 0x06) === 0x02
  )
    return "mp3";
  if (header.toString("latin1", 4, 8) === "ftyp") return "mp4";
  if (header.length >= 4 && header.readUInt32BE(0) === 0x1a45dfa3) return "webm";
  return undefined;
}

const inputTypes = new Map<string, string>([
  ...Object.entries(audioFiles).map(([format, file]) => [format, file.mime] as const),
  ["ogg", "audio/ogg"],
  ["oga", "audio/ogg"],
  ["mp4", "audio/mp4"],
  ["m4a", "audio/mp4"],
  ["webm", "audio/webm"],
  ["mpeg", "audio/mpeg"],
  ["mpga", "audio/mpeg"],
]);

export function audioUpload(path: string, bytes: Uint8Array<ArrayBuffer>): File | undefined {
  const name = basename(path);
  const ext = extname(name).slice(1).toLowerCase();
  const declared = inputTypes.get(ext);
  if (declared) return new File([bytes], name, { type: declared });
  const detected = container(bytes);
  if (!detected) return undefined;
  const type = inputTypes.get(detected);
  if (!type) return undefined;
  const suffix = detected === "opus" ? "ogg" : detected;
  return new File([bytes], `${name}.${suffix}`, { type });
}

export function matchesSpeechFormat(
  bytes: Uint8Array,
  contentType: string,
  format: SpeechFormat,
): boolean {
  const type = contentType.split(";", 1)[0]?.trim().toLowerCase();
  const file = audioFiles[format];
  if (
    type &&
    type !== "application/octet-stream" &&
    type !== file.mime &&
    !file.aliases.includes(type)
  )
    return false;
  return container(bytes) === format;
}
