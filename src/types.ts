export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  role: "customer" | "admin";
  status: "active" | "disabled";
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  imageUrl?: string;
}

export interface Product {
  id: number;
  categoryId: number;
  name: string;
  description?: string;
  price: number;
  imageUrl?: string;
  isAvailable: boolean;
  stockQty: number;
}

export interface CartItem {
  productId: number;
  product: Product;
  quantity: number;
  notes?: string;
}

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  notes?: string;
}

export interface Order {
  id: number;
  userId: number;
  orderCode: string;
  subtotalAmount: number;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: "Cash" | "GCash" | "Maya";
  status: "Pending" | "Confirmed" | "Preparing" | "Ready for Pickup" | "Completed" | "Cancelled";
  deliveryAddress: string;
  phone: string;
  notes?: string;
  items: OrderItem[];
  createdAt: string;
}

export interface Payment {
  id: number;
  orderId: number;
  paymentMethod: string;
  transactionReference?: string;
  amountPaid: number;
  proofImage: string; // Base64
  status: "Unverified" | "Verified" | "Rejected";
  verifiedBy?: number;
  verifiedAt?: string;
  createdAt: string;
}

export interface AppNotification {
  id: number;
  userId: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface StoreSettings {
  businessName: string;
  logoUrl: string;
  deliveryFee: number;
  phone: string;
  address: string;
  gcashQr: string;
  mayaQr: string;
}
