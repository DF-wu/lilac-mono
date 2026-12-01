import { useId } from "react";
import { useStore } from "zustand";
import type { createPreferences } from "../preferences";
import { speechFormats, validateSpeechConfig, validateSpeechEndpoint } from "../speech";
import { Input } from "./ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Textarea } from "./ui/textarea";

const formatOptions = speechFormats.map((value) => ({ value, label: value.toUpperCase() }));

export function SpeechSettings({
  preferences,
}: {
  preferences: ReturnType<typeof createPreferences>;
}) {
  const id = useId();
  const speech = useStore(preferences, (state) => state.speech);
  const { setSpeechEndpoint, setSpeechToken, setSpeechOptions } = preferences.getState();
  const endpointError = speech.endpoint
    ? validateSpeechEndpoint(speech.endpoint, speech.token)
    : undefined;
  const error = speech.endpoint ? validateSpeechConfig(speech) : undefined;

  return (
    <section className="mb-8 flex flex-col gap-4" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="text-lg font-semibold">
        Text-to-speech
      </h2>
      <p className="text-sm text-muted-foreground" id={`${id}-help`}>
        Enter an OpenAI-compatible API base URL ending in /v1 or the full speech endpoint. Read
        aloud sends the selected message text directly to this service. Clear the URL to turn it
        off.
      </p>
      <label className="grid gap-2 text-sm" htmlFor={`${id}-endpoint`}>
        Speech URL
        <Input
          id={`${id}-endpoint`}
          type="url"
          placeholder="https://tts.example.com/v1"
          value={speech.endpoint}
          onChange={(event) => setSpeechEndpoint(event.target.value.trim())}
          aria-invalid={!!endpointError}
          aria-describedby={`${id}-help ${id}-error`}
          autoComplete="off"
        />
      </label>
      <label className="grid gap-2 text-sm" htmlFor={`${id}-token`}>
        Service API key (optional)
        <Input
          id={`${id}-token`}
          type="password"
          value={speech.token}
          autoComplete="off"
          aria-describedby={`${id}-storage`}
          onChange={(event) => setSpeechToken(event.target.value)}
        />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="grid min-w-0 gap-2 text-sm" htmlFor={`${id}-model`}>
          Model name
          <Input
            id={`${id}-model`}
            value={speech.model}
            maxLength={256}
            required={!!speech.endpoint}
            aria-describedby={`${id}-error`}
            onChange={(event) => setSpeechOptions({ model: event.target.value })}
            autoComplete="off"
          />
        </label>
        <label className="grid min-w-0 gap-2 text-sm" htmlFor={`${id}-voice`}>
          Voice
          <Input
            id={`${id}-voice`}
            value={speech.voice}
            placeholder="alloy"
            maxLength={256}
            onChange={(event) => setSpeechOptions({ voice: event.target.value })}
            autoComplete="off"
          />
        </label>
        <label className="grid min-w-0 gap-2 text-sm" htmlFor={`${id}-speed`}>
          Speed
          <Input
            id={`${id}-speed`}
            type="number"
            inputMode="decimal"
            min={0.25}
            max={4}
            step="any"
            placeholder="1"
            value={speech.speed}
            aria-describedby={`${id}-error`}
            onChange={(event) => setSpeechOptions({ speed: event.target.value })}
          />
        </label>
        <div className="grid min-w-0 gap-2 text-sm">
          <span id={`${id}-format`}>Audio format</span>
          <Select
            items={formatOptions}
            value={speech.format}
            onValueChange={(format) => {
              if (format) setSpeechOptions({ format });
            }}
          >
            <SelectTrigger className="w-full" aria-labelledby={`${id}-format`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {formatOptions.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
      <label className="grid gap-2 text-sm" htmlFor={`${id}-instructions`}>
        Speech instructions (optional)
        <Textarea
          id={`${id}-instructions`}
          value={speech.instructions}
          maxLength={4096}
          className="max-h-40"
          placeholder="Example: Speak slowly and clearly."
          onChange={(event) => setSpeechOptions({ instructions: event.target.value })}
        />
      </label>
      <p id={`${id}-error`} className="text-sm text-destructive empty:hidden" role="status">
        {error}
      </p>
      <p className="text-sm text-muted-foreground" id={`${id}-storage`}>
        Preferences are saved for your account on this device. The API key stays in this tab until
        reload, sign-out, or a URL change. Speed and instructions depend on your service and model.
      </p>
    </section>
  );
}
