import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Send } from "lucide-react";
import { askBoard } from "@/lib/api";
import { useSmartBite } from "@/lib/store";
import { DEMO_DISCLAIMER } from "@/lib/types";
import { useHydrated } from "@/lib/use-hydrated";

const STARTERS = [
  "Find something filling under ₹120.",
  "Which coupon gives the lowest final price?",
  "I want something spicy under ₹150.",
  "Find a good deal for two people.",
  "I am bored of mess food. Suggest something different.",
];

export function AskView({ seed }: { seed?: string }) {
  const ready = useHydrated();
  const prefs = useSmartBite((state) => state.prefs);
  const messages = useSmartBite((state) => state.messages);
  const pushMessage = useSmartBite((state) => state.pushMessage);
  const clearChat = useSmartBite((state) => state.clearChat);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  useEffect(() => {
    if (seed) setDraft(seed);
  }, [seed]);

  const shown = ready ? messages : [];

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || pending) return;
    const history = useSmartBite.getState().messages.map((message) => ({
      role: message.role,
      text: message.text,
    }));
    pushMessage({ id: crypto.randomUUID(), role: "user", text: trimmed });
    setDraft("");
    setPending(true);
    setNote(null);
    const result = await askBoard({
      message: trimmed,
      prefs: useSmartBite.getState().prefs,
      history,
    });
    pushMessage({ id: crypto.randomUUID(), role: "assistant", text: result.text });
    setNote(
      result.note
        ? result.note
        : result.from === "menu"
          ? "Answered from the demo board. The assistant did not reply."
          : null,
    );
    setPending(false);
  }

  return (
    <div className="mx-auto flex min-h-[70dvh] max-w-2xl flex-col">
      <header>
        <p className="text-xs font-semibold tracking-widest text-muted uppercase">Ask</p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <h1 className="text-4xl">Which deal actually wins?</h1>
          {shown.length > 0 ? (
            <button type="button" className="btn btn-ghost" onClick={clearChat}>
              Clear
            </button>
          ) : null}
        </div>
        <p className="mt-2 text-sm text-muted">
          {prefs ? (
            "Answers use your plan and the demo board only."
          ) : (
            <>
              No plan yet, so answers assume a ₹149 veg lunch. <Link to="/plan" className="underline">Set your own.</Link>
            </>
          )}
        </p>
        <p className="mt-1 text-xs text-muted">{DEMO_DISCLAIMER}</p>
      </header>

      <div className="mt-6 flex flex-1 flex-col gap-3">
        <div className="bubble-bot">
          <p>Ask for a filling plate, a coupon, or a share box. I will quote estimated payables, not menu stickers, and I will not invent a code.</p>
        </div>
        {shown.map((message) => (
          <div key={message.id} className={message.role === "user" ? "bubble-user" : "bubble-bot"}>
            <p>{message.text}</p>
          </div>
        ))}
        {pending ? (
          <div className="bubble-bot">
            <p className="text-muted">Checking the demo board…</p>
          </div>
        ) : null}
        {note ? <p className="text-xs text-muted">{note}</p> : null}
      </div>

      <div className="sticky bottom-20 z-20 mt-4 grid gap-3 bg-paper pt-2 md:bottom-0">
        <div className="min-w-0 overflow-x-auto">
          <div className="flex w-max gap-2">
            {STARTERS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="chip shrink-0"
                onClick={() => void send(prompt)}
                disabled={pending || !ready}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            void send(draft);
          }}
        >
          <label className="sr-only" htmlFor="ask">
            Ask SmartBite
          </label>
          <input
            id="ask"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Best deal for two under 200?"
            maxLength={400}
            className="chip min-w-0 flex-1 text-left"
          />
          <button type="submit" className="btn btn-primary size-11 shrink-0 px-0" aria-label="Send" disabled={pending || !ready || !draft.trim()}>
            <Send className="size-4" aria-hidden />
          </button>
        </form>
      </div>
    </div>
  );
}
