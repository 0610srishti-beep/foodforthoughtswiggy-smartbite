import { createFileRoute } from "@tanstack/react-router";
import { BitesView } from "@/components/bites-view";
import { DEAL_CATEGORIES, type DealCategory } from "@/lib/types";

type BitesSearch = { restaurant?: string; category?: DealCategory };

export const Route = createFileRoute("/bites")({
  validateSearch: (search: Record<string, unknown>): BitesSearch => ({
    restaurant: typeof search.restaurant === "string" ? search.restaurant.slice(0, 80) : undefined,
    category: DEAL_CATEGORIES.includes(search.category as DealCategory)
      ? (search.category as DealCategory)
      : undefined,
  }),
  component: BitesPage,
});

function BitesPage() {
  const search = Route.useSearch();
  return <BitesView restaurant={search.restaurant} category={search.category} />;
}
