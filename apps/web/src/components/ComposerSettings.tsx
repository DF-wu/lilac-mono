import { useId, useState } from "react";
import { PASTED_TEXT_ATTACHMENT_MIN_LENGTH } from "../pasted-file";
import type { createPreferences } from "../preferences";
import { Input } from "./ui/input";

export function ComposerSettings({
  preferences,
}: {
  preferences: ReturnType<typeof createPreferences>;
}) {
  const id = useId();
  const [invalid, setInvalid] = useState(false);
  return (
    <section className="mb-8 space-y-2">
      <h2>Composer</h2>
      <label className="block text-sm" htmlFor={id}>
        Paste attachment threshold
      </label>
      <Input
        id={id}
        className="w-40 max-w-full"
        type="number"
        min={0}
        max={Number.MAX_SAFE_INTEGER}
        step={1}
        required
        defaultValue={preferences.getState().pasteThreshold}
        aria-describedby={invalid ? `${id}-help ${id}-error` : `${id}-help`}
        aria-invalid={invalid}
        onChange={() => setInvalid(false)}
        onBlur={(event) => {
          const field = event.currentTarget;
          const saved = preferences.getState().setPasteThreshold(field.value);
          setInvalid(!saved);
          if (saved) field.value = String(preferences.getState().pasteThreshold);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          event.preventDefault();
          event.currentTarget.blur();
        }}
      />
      <p id={`${id}-help`} className="text-sm text-muted-foreground">
        Pasted text at or above this length becomes a text file. The default is{" "}
        {PASTED_TEXT_ATTACHMENT_MIN_LENGTH} UTF-16 code units. Use 0 to disable. Saved for your
        account on this device.
      </p>
      {invalid ? (
        <p id={`${id}-error`} className="text-sm text-destructive" role="alert">
          Enter a whole number from 0 to {Number.MAX_SAFE_INTEGER.toLocaleString()}. The previous
          threshold is still active.
        </p>
      ) : null}
    </section>
  );
}
