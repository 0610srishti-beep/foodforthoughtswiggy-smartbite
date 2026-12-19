import catalogJson from "@/data/catalog.json";
import type { MenuItem, Offer } from "@/lib/types";

export const CATALOG_SOURCE = catalogJson.source;
export const CATALOG_DISCLAIMER = catalogJson.disclaimer;
export const MENU: MenuItem[] = catalogJson.items as MenuItem[];
export const OFFERS: Offer[] = catalogJson.offers as Offer[];

export function itemById(id: string) {
  return MENU.find((item) => item.id === id) ?? null;
}

export function offersFor(restaurant: string) {
  return OFFERS.filter((offer) => offer.restaurant === restaurant);
}

export function restaurants() {
  const names = [...new Set(MENU.map((item) => item.restaurant))];
  return names.map((name) => {
    const plates = MENU.filter((item) => item.restaurant === name);
    const offer = OFFERS.find((row) => row.restaurant === name) ?? null;
    return {
      name,
      zone: plates[0]?.zone ?? "Anywhere",
      count: plates.length,
      offer,
    };
  });
}
