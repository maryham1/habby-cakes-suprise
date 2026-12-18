
export const TREAT_CATEGORIES = [
  { value: "CAKES", label: "Cakes" },
  { value: "PARFAIT", label: "Parfait" },
  { value: "PASTRIES", label: "Pastries" },
  { value: "DRINKS", label: "Drinks" },
  { value: "GIFT_ITEMS", label: "Gift Items" },
] as const;

export const GIFT_SUBCATEGORIES = [
  { value: "TEDDY_BEARS", label: "Teddy Bears" },
  { value: "FLOWERS", label: "Flowers" },
  { value: "JEWELLERY", label: "Jewellery" },
  { value: "BOTTLES", label: "Bottles" },
  { value: "CHOCOLATES_COOKIES", label: "Chocolates & Cookies" },
  { value: "CHAMPAGNES_WINES", label: "Champagnes & Wines" },
  { value: "BALLOONS", label: "Balloons" },
  { value: "PERFUMES", label: "Perfumes" },
] as const;

export type TreatCategory =
  (typeof TREAT_CATEGORIES)[number]["value"];

export type GiftSubcategory =
  (typeof GIFT_SUBCATEGORIES)[number]["value"];

export type TreatCategoryLabel =
  (typeof TREAT_CATEGORIES)[number]["label"];

export type GiftSubcategoryLabel =
  (typeof GIFT_SUBCATEGORIES)[number]["label"];

export interface Treat {
  id: string;
  name: string;
  description: string;
  price: number;
  category: TreatCategoryLabel;
  subcategory?: GiftSubcategoryLabel | null;
  image: string;
  stock: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TreatInput {
  name: string;
  description: string;
  price: number;
  category: TreatCategory;
  subcategory: GiftSubcategory | null;
  image: string;
  stock: number;
  isActive: boolean;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface TreatListResponse {
  success: boolean;
  data: Treat[];
  pagination: Pagination;
}
