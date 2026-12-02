import { useId } from "react";
import { useStore } from "zustand";
import type { createPreferences } from "../preferences";
import { validateDictationEndpoint, validateDictationOptions } from "../dictation";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";

export function DictationSettings({
  preferences,
}: {
  preferences: ReturnType<typeof createPreferences>;
}) {
  const id = useId();
  const endpoint = useStore(preferences, (state) => state.asrEndpoint);
  const model = useStore(preferences, (state) => state.asrModel);
  const token = useStore(preferences, (state) => state.asrToken);
  const options = useStore(preferences, (state) => state.asrOptions);
  const error = endpoint ? validateDictationEndpoint(endpoint, !!token) : undefined;
  const languageError = validateDictationOptions({ language: options.language });
  const temperatureError = validateDictationOptions({ temperature: options.temperature });
  const actions = preferences.getState();
  return (
    <section className="space-y-4 mb-8" aria-label="Dictation">
      <h2 className="text-lg font-semibold">Dictation</h2>
      <p className="text-sm text-muted-foreground" id={`${id}-help`}>
        Use an API base URL ending in /v1 or /v1/, or a complete transcription URL. Recordings go
        directly to this service. Text is added to your draft, never sent automatically. Leave the
        URL empty to turn dictation off.
      </p>
      <label className="grid gap-2 text-sm" htmlFor={`${id}-endpoint`}>
        Transcription URL
        <Input
          id={`${id}-endpoint`}
          type="url"
          placeholder="https://asr.example.com/v1/audio/transcriptions"
          value={endpoint}
          onChange={(event) => actions.setAsrEndpoint(event.target.value.trim())}
          aria-invalid={!!error}
          aria-describedby={`${id}-help ${id}-error`}
          autoComplete="off"
        />
      </label>
      <p id={`${id}-error`} className="text-sm text-destructive" role={error ? "alert" : undefined}>
        {error}
      </p>
      <label className="grid gap-2 text-sm" htmlFor={`${id}-model`}>
        Transcription model
        <Input
          id={`${id}-model`}
          value={model}
          placeholder="whisper-1"
          maxLength={256}
          onChange={(event) => actions.setAsrModel(event.target.value)}
          autoComplete="off"
        />
      </label>
      <label className="grid gap-2 text-sm" htmlFor={`${id}-token`}>
        Service API token (optional)
        <Input
          id={`${id}-token`}
          type="password"
          value={token}
          autoComplete="off"
          aria-describedby={`${id}-storage`}
          onChange={(event) => actions.setAsrToken(event.target.value)}
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="grid min-w-0 content-start gap-2 text-sm">
          <label htmlFor={`${id}-language`}>Language (optional)</label>
          <Input
            id={`${id}-language`}
            value={options.language}
            placeholder="Auto-detect"
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => actions.setAsrOption("language", event.target.value)}
            aria-invalid={!!languageError}
            aria-describedby={`${id}-language-help`}
          />
          <p
            id={`${id}-language-help`}
            className={languageError ? "text-destructive" : "text-muted-foreground"}
            aria-live="polite"
          >
            {languageError ?? "Two-letter language code, such as zh or en."}
          </p>
        </div>
        <div className="grid min-w-0 content-start gap-2 text-sm">
          <label htmlFor={`${id}-temperature`}>Temperature (optional)</label>
          <Input
            id={`${id}-temperature`}
            inputMode="decimal"
            value={options.temperature}
            placeholder="Service default"
            autoComplete="off"
            onChange={(event) => actions.setAsrOption("temperature", event.target.value)}
            aria-invalid={!!temperatureError}
            aria-describedby={`${id}-temperature-help`}
          />
          <p
            id={`${id}-temperature-help`}
            className={temperatureError ? "text-destructive" : "text-muted-foreground"}
            aria-live="polite"
          >
            {temperatureError ?? "Enter 0 to 1. Lower values favor more consistent wording."}
          </p>
        </div>
      </div>
      <label className="grid gap-2 text-sm" htmlFor={`${id}-prompt`}>
        Transcription prompt (optional)
        <Textarea
          id={`${id}-prompt`}
          className="max-h-40"
          value={options.prompt}
          placeholder="Use Traditional Chinese and spell the product name Catalina."
          onChange={(event) => actions.setAsrOption("prompt", event.target.value)}
        />
      </label>
      <p className="text-sm text-muted-foreground" id={`${id}-storage`}>
        This browser remembers the token for your account and transcription URL. Clear the token
        field to delete the saved key for this URL.
      </p>
    </section>
  );
}
