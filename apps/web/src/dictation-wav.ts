import { Result } from "better-result";

export async function dictationWav(audio: Blob, signal: AbortSignal, maxBytes: number) {
  const decoded = await Result.tryPromise({
    try: async () => {
      const context = new OfflineAudioContext(1, 1, 16_000);
      return context.decodeAudioData(await audio.arrayBuffer());
    },
    catch: () =>
      "The service requires WAV for this recording, but the browser could not convert it.",
  });
  if (decoded.isErr()) return decoded;
  if (signal.aborted) return Result.err("Dictation cancelled.");
  const buffer = decoded.value;
  const dataBytes = buffer.length * 2;
  if (44 + dataBytes > maxBytes) return Result.err("Recording is too large. Try a shorter take.");

  const bytes = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(bytes);
  const header = new Uint8Array(bytes, 0, 44);
  const ascii = new TextEncoder();
  header.set(ascii.encode("RIFF"), 0);
  view.setUint32(4, 36 + dataBytes, true);
  header.set(ascii.encode("WAVEfmt "), 8);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  header.set(ascii.encode("data"), 36);
  view.setUint32(40, dataBytes, true);

  const channels = [];
  for (let index = 0; index < buffer.numberOfChannels; index++)
    channels.push(buffer.getChannelData(index));
  for (let frame = 0; frame < buffer.length; frame++) {
    let sum = 0;
    for (const channel of channels) sum += channel[frame]!;
    const sample = Math.max(-1, Math.min(1, sum / channels.length));
    view.setInt16(44 + frame * 2, Math.round(sample * (sample < 0 ? 32768 : 32767)), true);
  }
  return Result.ok(new Blob([bytes], { type: "audio/wav" }));
}
