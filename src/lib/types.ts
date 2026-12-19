export const MEAL_TIMES = ["breakfast", "lunch", "snacks", "dinner"] as const;
export const DIETS = ["veg", "egg", "non-veg", "anything"] as const;
export const ITEM_DIETS = ["veg", "egg", "non-veg"] as const;
export const SPICES = ["mild", "medium", "hot"] as const;
export const CUISINES = [
  "South Indian",
  "North Indian",
  "Biryani",
  "Chinese",
  "Rolls",
  "Street",
  "Cafe",
] as const;
export const PRIORITIES = ["protein", "filling", "light", "deals", "quick"] as const;
export const CAMPUSES = [
  "Anywhere",
  "North Gate",
  "Hostel Circle",
  "Library Lawn",
  "South Mess",
] as const;
export const OFFER_KINDS = ["flat", "percent", "free-delivery"] as const;
export const DEAL_CATEGORIES = [
  "best",
  "under99",
  "under149",
  "flat",
  "percent",
  "combos",
  "value",
] as const;

export type MealTime = (typeof MEAL_TIMES)[number];
export type Diet = (typeof DIETS)[number];
export type ItemDiet = (typeof ITEM_DIETS)[number];
export type Spice = (typeof SPICES)[number];
export type Cuisine = (typeof CUISINES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Campus = (typeof CAMPUSES)[number];
export type OfferKind = (typeof OFFER_KINDS)[number];
export type DealCategory = (typeof DEAL_CATEGORIES)[number];

export type Preferences = {
  budget: number;
  mealTime: MealTime;
  diet: Diet;
  cuisines: Cuisine[];
  spice: Spice;
  priorities: Priority[];
  campus: Campus;
};

export type MenuItem = {
  id: string;
  name: string;
  restaurant: string;
  cuisine: Cuisine;
  diet: ItemDiet;
  price: number;
  originalPrice: number | null;
  rating: number;
  timeMins: number;
  calories: number;
  protein: number;
  spice: Spice;
  mealTimes: MealTime[];
  zone: Exclude<Campus, "Anywhere">;
  image: string;
  includes: string;
  serves: number;
};

export type Offer = {
  id: string;
  restaurant: string;
  code: string | null;
  kind: OfferKind;
  flatOff: number;
  percentOff: number;
  maxDiscount: number | null;
  minOrder: number;
  freeDelivery: boolean;
  label: string;
  detail: string;
  restrictions: string[];
};

export const DEFAULT_PREFS: Preferences = {
  budget: 149,
  mealTime: "lunch",
  diet: "veg",
  cuisines: [],
  spice: "medium",
  priorities: ["filling"],
  campus: "Anywhere",
};

export const DEMO_DISCLAIMER =
  "Illustrative demo data. Not live Swiggy inventory or verified offers.";
