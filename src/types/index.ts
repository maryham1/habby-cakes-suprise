export type TreatCategory =
  | "Cakes"
  | "Parfait"
  | "Pastries"
  | "Drinks"
  | "Gift Items";

export type GiftSubcategory =
  | "Teddy Bears"
  | "Flowers"
  | "Jewellery"
  | "Bottles"
  | "Chocolates & Cookies"
  | "Champagnes & Wines"
  | "Balloons"
  | "Perfumes";

export interface Treat {
  id: number;
  name: string;
  price: number;
  description: string;
  category: TreatCategory;
  subcategory?: GiftSubcategory;
  image: string;
}
