export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type ListingCondition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";
export type PaymentMethod = "online" | "cod";
export type TransactionStatus = "pending" | "paid" | "failed" | "refunded";

export interface AppUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  profileImage?: string | null;
  phone?: string;
  address?: string;
  role: Role;
  sellerStatus?: SellerStatus | null;
  businessName?: string;
  businessDescription?: string;
  isBanned?: boolean;
  isSuspended?: boolean;
  wishlist?: string[];
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount?: number;
  createdAt?: string;
}

export interface ListingSeller {
  id: string;
  name: string;
  businessName?: string | null;
  profileImage?: string | null;
  address?: string | null;
  rating: number;
  reviewCount: number;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  isDeleted?: boolean;
  createdAt: string;
  updatedAt: string;
  category?: { id: string; name: string; image: string } | null;
  seller?: ListingSeller | null;
  sellerRating?: number;
  sellerReviewCount?: number;
  orderCount?: number;
}

export interface Payment {
  id: string;
  orderId: string;
  transactionId: string;
  amount: number;
  method: string;
  status: TransactionStatus;
  gatewayResponse?: unknown;
  createdAt: string;
}

export interface Order {
  id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  shippingAddress: string;
  createdAt: string;
  updatedAt: string;
  listingTitle?: string;
  listing: {
    id: string;
    title: string;
    image: string | null;
    price: number;
    condition?: string | null;
    location?: string | null;
    status?: string | null;
    isDeleted?: boolean;
  };
  buyer: { id: string; name: string; email: string; profileImage?: string | null };
  seller: {
    id: string;
    name: string;
    businessName?: string | null;
    email: string;
    profileImage?: string | null;
  };
  payment: Payment | null;
  review: Review | null;
}

export interface Review {
  id: string;
  orderId: string;
  reviewerId: string;
  sellerId: string;
  listingId: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer?: {
    id: string;
    name: string;
    profileImage?: string | null;
    email?: string;
  } | null;
  seller?: { id: string; name: string; businessName?: string | null } | null;
  listing?: { id: string; title: string; image?: string | null } | null;
  order?: { id: string; status: string; amount: number; createdAt: string } | null;
}

export interface SellerApplication {
  id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
  user?: AppUser;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
