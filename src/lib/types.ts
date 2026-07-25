export type Category = {
  id: string;
  slug: string;
  name: string;
  image: string;
  description: string;
  sortOrder: number;
  active: boolean;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  categoryName: string;
  unit: string;
  price: number;
  originalPrice?: number;
  image: string;
  description: string;
  stock: number;
  organic?: boolean;
  seasonal?: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  harvestDate?: string;
  storage?: string;
  nutrition?: string;
  active: boolean;
  costPrice?: number;
};

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type OrderItem = {
  productId: string;
  slug: string;
  name: string;
  unit: string;
  price: number;
  quantity: number;
  image: string;
};

export type Order = {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  pincode: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  status: OrderStatus;
  whatsappSent: boolean;
  whatsappUrl: string;
  createdAt: string;
  updatedAt: string;
};

export type CartItem = {
  id: string;
  slug: string;
  name: string;
  unit: string;
  price: number;
  image: string;
  quantity: number;
};

export type CustomerUser = {
  id: string;
  name: string;
  email: string;
  phone?: string;
};

export type BudgetStats = {
  revenue: number;
  cost: number;
  profit: number;
  orderCount: number;
  avgOrderValue: number;
  deliveredCount: number;
  pendingCount: number;
  cancelledCount: number;
  byStatus: { status: OrderStatus; count: number; revenue: number }[];
  byDay: { date: string; revenue: number; orders: number }[];
  topProducts: { name: string; quantity: number; revenue: number }[];
};

export type SiteLocation = {
  id: string;
  name: string;
  type: "farm" | "market";
  address: string;
  phone: string;
  hours: string;
};

export type SiteSettings = {
  businessName: string;
  tagline: string;
  whatsapp: string;
  email: string;
  heroEyebrow: string;
  heroAccent1: string;
  heroMiddle: string;
  heroAccent2: string;
  heroLine2: string;
  heroSubtitle: string;
  storyHeading: string;
  storyTeaser: string;
  aboutIntro: string;
  aboutBody1: string;
  aboutBody2: string;
  footerBlurb: string;
  locations: SiteLocation[];
};

export type BulkRequestStatus = "new" | "in_progress" | "resolved";

/** @deprecated Use BulkRequestStatus */
export type ComplaintStatus = BulkRequestStatus;

export type BulkRequest = {
  id: string;
  name: string;
  phone: string;
  businessName: string;
  items: string;
  quantity: string;
  deliveryArea: string;
  preferredDate: string;
  notes: string;
  message: string;
  status: BulkRequestStatus;
  whatsappUrl: string;
  createdAt: string;
  updatedAt: string;
};

/** @deprecated Use BulkRequest */
export type Complaint = BulkRequest;

export const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "out_for_delivery", label: "Out for delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];
