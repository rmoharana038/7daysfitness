export type ServiceIconName =
  | 'flame'
  | 'trending-up'
  | 'dumbbell'
  | 'scissors'
  | 'zap'
  | 'weight'
  | 'shield'
  | 'heart-pulse'
  | 'utensils'
  | 'user-check';

export interface GymService {
  id: string;
  name: string;
  shortDesc: string;
  category: 'Transformation' | 'Training' | 'Nutrition & Coaching';
  icon: ServiceIconName;
  highlights: string[];
  recommendedFor: string;
}

export interface MembershipPlan {
  id: string;
  name: string;
  group: 'admission' | 'without_admission' | 'special' | 'personal_training';
  durationMonths: number;
  originalPrice: number;
  price: number;
  discountLabel?: string;
  subtitle: string;
  features: string[];
  popular?: boolean;
  isOffer?: boolean;
}

export interface OfferBanner {
  enabled: boolean;
  badge: string;
  title: string;
  subtitle: string;
  highlightPrice: string;
  regularPrice: string;
  ctaText: string;
}

export interface SiteStat {
  label: string;
  value: string;
}

export interface SiteContent {
  gymName: string;
  tagline: string;
  heroTitle: string;
  heroHighlight: string;
  heroSubtitle: string;
  phone: string;
  contactPerson: string;
  whatsappNumber: string; // digits only with country code e.g. 919692273533
  email: string;
  address: string;
  hours: string;
  instagramUrl: string;
  instagramHandle: string;
  googleMapUrl: string;
  googleMapEmbedUrl: string;
  couponCode: string;
  couponDiscountPercent: number;
  localDeliveryFee: number;
  adminPasscodeHash: string;
  adminPasscode?: string; // legacy backup import support only
  offerBanner: OfferBanner;
  stats: SiteStat[];
  services: GymService[];
  plans: MembershipPlan[];
}

export type ProductCategory =
  | 'Whey Protein'
  | 'Mass Gainer'
  | 'Pre-Workout'
  | 'Creatine'
  | 'BCAA & EAA'
  | 'Vitamins & Health'
  | 'Fat Burners'
  | 'Accessories';

export interface SupplementProduct {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  mrp: number;
  weight: string;
  flavors: string[];
  stock: number;
  image: string;
  description: string;
  highlights: string[];
  featured: boolean;
  rating: number;
  reviewsCount: number;
  inStock: boolean;
}

export interface CartItem {
  productId: string;
  flavor: string;
  quantity: number;
}

export type ClientStatus = 'Active' | 'Expiring Soon' | 'Expired' | 'Pending';
export type PaymentStatus = 'Paid' | 'Partial' | 'Due';

export interface GymClient {
  id: string;
  name: string;
  phone: string;
  email: string;
  gender: 'Male' | 'Female' | 'Other';
  age?: number;
  planName: string;
  goal: string;
  startDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  totalFee: number;
  feePaid: number;
  paymentStatus: PaymentStatus;
  status: ClientStatus;
  trainerAssigned?: string;
  notes?: string;
  source: 'Walk-in' | 'Website Booking' | 'WhatsApp' | 'Instagram';
  createdAt: string;
}

export type OrderStatus = 'Pending' | 'Confirmed' | 'Packed' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  productId: string;
  productName: string;
  flavor: string;
  price: number;
  quantity: number;
  category: ProductCategory;
}

export interface StoreOrder {
  id: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  deliveryMethod: 'Gym Pickup (Free)' | 'Balasore Local Delivery';
  paymentMethod: 'UPI on WhatsApp' | 'Cash on Pickup/Delivery';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  couponUsed?: string;
  status: OrderStatus;
  channel: 'Online Store' | 'Walk-in Counter' | 'WhatsApp Order';
  notes?: string;
  createdAt: string;
}
