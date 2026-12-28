export interface ListingFormValues {
  title: string; description: string; categoryId: string; condition: string;
  price: string | number; location: string; images: string[];
}
export const CONDITIONS = ["new", "like-new", "used", "refurbished"];
