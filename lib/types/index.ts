import { User, Vendor, Supplier, Product, Order, OrderItem, Category } from "@prisma/client";

// Re-export Prisma types
export type {
  User,
  Vendor,
  Supplier,
  Product,
  Order,
  OrderItem,
  Category,
  UserRole,
  BusinessType,
  SupplierType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Unit,
  Grade,
  NotificationType,
} from "@prisma/client";

// Extended types with relations
export type ProductWithRelations = Product & {
  category: Category;
  supplier: Supplier & {
    user: User;
  };
};

export type OrderWithRelations = Order & {
  items: (OrderItem & {
    product: Product;
  })[];
  vendor: Vendor & {
    user: User;
  };
  supplier: Supplier & {
    user: User;
  };
};

export type VendorWithUser = Vendor & {
  user: User;
};

export type SupplierWithUser = Supplier & {
  user: User;
};

// Cart types
export interface CartItem {
  productId: string;
  name: string;
  nameHindi: string;
  image: string;
  pricePerUnit: number;
  unit: string;
  quantity: number;
  supplierId: string;
  supplierName: string;
  minimumOrder: number;
  stockQuantity: number;
}

export interface CartStore {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
  getItemCount: () => number;
}

// Address type
export interface Address {
  street: string;
  area: string;
  city: string;
  state: string;
  pincode: string;
  lat?: number;
  lng?: number;
}

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Form data types
export interface LoginFormData {
  phone: string;
  otp: string;
}

export interface VendorRegistrationData {
  name: string;
  phone: string;
  businessName: string;
  businessType: string;
  gstNumber?: string;
  address: Address;
  language: string;
}

export interface CheckoutFormData {
  deliveryAddress: Address;
  deliverySlot: Date;
  deliveryNotes?: string;
  paymentMethod: string;
}
