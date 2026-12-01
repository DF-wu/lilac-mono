import type { DisplayMessage } from "@stanley2058/lilac-client-protocol";
import { LoaderCircle, Play, Square, Volume2 } from "lucide-react";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useStore } from "zustand";
import type { createPreferences } from "../preferences";
import { createSpeechPlayer } from "../speech";
import { hasSpeechText, messageSpeechText } from "../speech-text";
import { IconButton } from "./ui";
import { toast } from "./ui/toast";

type Preferences = ReturnType<typeof createPreferences>;
type Player = ReturnType<typeof createSpeechPlayer>;
type ReadAloudServices = { player: Player; preferences: Preferences };
const ReadAloudContext = createContext<ReadAloudServices | undefined>(undefined);

export function ReadAloudProvider({
  preferences,
  threadId,
  foreground,
  fetchSpeech,
  children,
}: {
  preferences: Preferences;
  threadId: string;
  foreground: boolean;
  fetchSpeech?: Parameters<typeof createSpeechPlayer>[0];
  children: ReactNode;
}) {
  const [player] = useState(() => createSpeechPlayer(fetchSpeech));
  const configured = useStore(preferences, (state) => !!state.speech.endpoint);
  const services = useMemo(() => ({ player, preferences }), [player, preferences]);

  useLayoutEffect(() => {
    if (!foreground) return;
    const unsubscribeConfig = preferences.subscribe((state, previous) => {
      if (state.speech !== previous.speech) player.stop();
    });
    const unsubscribePlayback = player.subscribe((state) => {
      if (state?.phase === "error") toast.add({ title: state.error, type: "error" });
    });
    return () => {
      unsubscribeConfig();
      unsubscribePlayback();
      player.stop();
    };
  }, [player, preferences, foreground, threadId]);

  return (
    <ReadAloudContext value={configured && foreground ? services : undefined}>
      {children}
    </ReadAloudContext>
  );
}

export function ReadAloud({
  message,
  group,
}: {
  message: DisplayMessage;
  group?: readonly DisplayMessage[];
}) {
  const services = useContext(ReadAloudContext);
  if (!services) return null;
  const messages = group ?? [message];
  if (!messages.some(hasSpeechText)) return null;
  return <ReadAloudButton {...services} messageId={message.id} messages={messages} />;
}

const controls = {
  idle: { label: "Read aloud", Icon: Volume2, status: "" },
  loading: { label: "Cancel speech generation", Icon: LoaderCircle, status: "Generating speech" },
  playing: { label: "Stop reading", Icon: Square, status: "Reading aloud" },
  ready: { label: "Play generated speech", Icon: Play, status: "Speech ready to play" },
  error: { label: "Retry read aloud", Icon: Volume2, status: "" },
};

function ReadAloudButton({
  player,
  preferences,
  messageId,
  messages,
}: ReadAloudServices & { messageId: string; messages: readonly DisplayMessage[] }) {
  const phase = useStore(player, (state) =>
    state?.messageId === messageId ? state.phase : "idle",
  );
  const { label, Icon, status } = controls[phase];
  function toggle() {
    const config = preferences.getState().speech;
    if (phase === "loading" || phase === "playing" || phase === "ready") {
      void player.toggle(messageId, "", config);
      return;
    }
    const text = messageSpeechText(messages);
    if (!text) {
      toast.add({ title: "This message has no text to read aloud.", type: "info" });
      return;
    }
    void player.toggle(messageId, text, config);
  }

  return (
    <>
      <IconButton label={label} onClick={toggle}>
        <Icon className={phase === "loading" ? "animate-spin" : undefined} />
      </IconButton>
      <span className="sr-only" role="status">
        {status}
      </span>
    </>
  );
}
