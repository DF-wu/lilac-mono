import type { DisplayMessage } from "@stanley2058/lilac-client-protocol";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import tone from "../assets/design-system/tone.wav";
import { ReadAloudProvider } from "../components/ReadAloud";
import { SpeechSettings } from "../components/SpeechSettings";
import { Message } from "../components/Timeline";
import { Button } from "../components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "../components/ui/collapsible";
import { createPreferences } from "../preferences";
import { noop } from "./shared";

const message: DisplayMessage = {
  id: "gallery-read-aloud",
  role: "assistant",
  parts: [{ type: "text", text: "Take the riverside path for the quietest walk." }],
};

function fetchSample(_url: string, { signal }: RequestInit) {
  return fetch(tone, { signal });
}

export function SpeechDemo() {
  const [preferences] = useState(() => {
    const preferences = createPreferences({
      installationId: "design-system",
      principalId: "speech-preview",
    });
    preferences.setState(({ speech }) => ({
      speech: { ...speech, endpoint: "https://tts.example.com/v1", model: "sample", format: "wav" },
    }));
    return preferences;
  });

  return (
    <ReadAloudProvider
      preferences={preferences}
      threadId="gallery-read-aloud"
      foreground
      fetchSpeech={fetchSample}
    >
      <div className="ds-conversation py-3">
        <Message
          message={message}
          canEdit={false}
          resourceUrl={(id) => id}
          onAction={noop}
          onReaction={noop}
        />
      </div>
      <p className="text-sm text-muted-foreground">
        Read aloud plays a sample tone in this preview.
      </p>
      <Collapsible>
        <CollapsibleTrigger render={<Button variant="ghost" />}>
          <ChevronRight />
          Text-to-speech setup
        </CollapsibleTrigger>
        <CollapsibleContent>
          <SpeechSettings preferences={preferences} />
        </CollapsibleContent>
      </Collapsible>
    </ReadAloudProvider>
  );
}
