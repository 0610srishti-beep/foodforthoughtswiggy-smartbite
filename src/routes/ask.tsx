import { createFileRoute } from "@tanstack/react-router";
import { AskView } from "@/components/ask-view";

type AskSearch = { q?: string };

export const Route = createFileRoute("/ask")({
  validateSearch: (search: Record<string, unknown>): AskSearch => ({
    q: typeof search.q === "string" ? search.q.slice(0, 180) : undefined,
  }),
  component: AskPage,
});

function AskPage() {
  const { q } = Route.useSearch();
  return <AskView seed={q} />;
}
