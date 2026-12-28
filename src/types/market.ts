export type Role = "user" | "seller" | "admin";
export type SellerStatus = "none" | "pending" | "approved" | "rejected";
export type Condition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export interface Category {
  _id: string; name: string; description?: string; image?: string; isActive?: boolean; listingCount?: number;
}

export interface Listing {
  _id: string; title: string; description: string; images: string[]; image?: string;
  price: number; categoryId: string; category?: string; categoryName?: string;
  condition: Condition; location: string; sellerId: string; sellerName?: string; sellerImage?: string | null;
  status: ListingStatus; isFeatured?: boolean; views?: number; createdAt: string; updatedAt?: string;
  reviews?: Review[];
}

export interface AppUser {
  id: string; _id?: string; name: string; email: string; image?: string | null;
  role: Role; sellerStatus?: SellerStatus; phone?: string; address?: string;
  businessName?: string; businessDescription?: string; isBanned?: boolean;
  wishlist?: string[]; createdAt?: string;
}

export interface Order {
  _id: string; buyerId: string; sellerId: string; listingId: string;
  listingTitle: string; listingImage?: string; amount: number; currency?: string;
  status: OrderStatus; paymentStatus: PaymentStatus; shippingAddress?: unknown;
  buyerName?: string; buyerEmail?: string; sellerName?: string; sellerEmail?: string;
  transactionId?: string; createdAt: string; updatedAt?: string;
  payment?: Payment | null; review?: Review | null;
}

export interface Payment {
  _id: string; orderId: string; transactionId?: string; stripeSessionId?: string;
  amount: number; currency?: string; method?: string; status: string;
  buyerId?: string; sellerId?: string; buyerEmail?: string; buyerName?: string; sellerName?: string;
  createdAt: string;
}

export interface Review {
  _id: string; orderId: string; reviewerId: string; reviewerName?: string;
  sellerId: string; listingId: string; rating: number; comment?: string; createdAt: string;
}

export interface SellerApplication {
  _id: string; userId: string; businessName: string; businessDescription: string;
  nidOrDocument: string; status: "pending" | "approved" | "rejected";
  applicantName?: string; applicantEmail?: string; reviewedBy?: string | null; reviewedAt?: string | null; createdAt: string;
}

export interface NotificationItem {
  _id: string; userId: string; title: string; message: string; type: string; isRead: boolean; createdAt: string;
}

export interface Paged<T> {
  listings?: T[]; items?: T[]; products?: T[];
  page: number; limit: number; total: number; totalPages: number; pages: number;
}

export const CONDITIONS: Condition[] = ["new", "like-new", "used", "refurbished"];
export const conditionLabel = (c?: string) => (c === "like-new" ? "Like new" : c ? c[0].toUpperCase() + c.slice(1) : "Used");
