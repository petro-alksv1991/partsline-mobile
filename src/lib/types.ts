export type Contact = { title: string; subtitle?: string | null; phone?: string | null; email?: string | null };

export type CategoryLite = { id: number; name: string; slug: string; image: string | null; description?: string | null };
export type CategoryNode = CategoryLite & { children: CategoryLite[] };
export type SubCategory = CategoryLite & { productCount?: number };

export type Manufacturer = { name: string; image: string | null };

export type ListProduct = {
  id: number;
  slug: string;
  title: string;
  code: string | null;
  description: string | null;
  price: number;
  quantityStore: number;
  quantityStock: number;
  side: string | null;
  images: { url: string }[];
  brand?: string | null;
  sku?: string | null;
  category?: string | null;
  compatibilityUncertain?: boolean;
};

export type AttributeFilter = { slug: string; name: string; terms: { slug: string; name: string; count: number }[] };

export type CategoryProductsResponse = {
  ok: boolean;
  pending?: boolean;
  products: ListProduct[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  filters?: AttributeFilter[];
};

export type SchemeMarker = {
  number: number;
  labelX: number;
  labelY: number;
  pointX: number;
  pointY: number;
  side: 'L' | 'R' | null;
  crossCodes: string[];
  codeNorms: string[];
};
export type Scheme = { id: number; imageUrl: string; markers: SchemeMarker[] };

export type ProductDetail = {
  id: number;
  slug: string;
  title: string;
  sku: string | null;
  code: string | null;
  reference: string | null;
  brand: string | null;
  description: string | null;
  specs: { label: string; value: string }[];
  price: number;
  quantityStore: number;
  quantityStock: number;
  side: string | null;
  images: { url: string }[];
  oeReferences: { name: string; code: string }[];
  category: { name: string; slug: string } | null;
  parentCategory: { name: string; slug: string } | null;
};

export type SimilarProduct = { id: number; slug: string; title: string; sku: string | null; imageUrl: string | null; price: number };

export type TecDocMake = { mfrId: number; mfrName: string };
export type TecDocModelSeries = { vehicleModelSeriesId: number; vehicleModelSeriesName: string };
export type TecDocEngine = {
  kTypeNumber: number;
  description: string;
  powerKw?: number;
  cylinderCapacityCcm?: number;
  constructionIntervalFrom?: string;
  constructionIntervalTo?: string;
  engineType?: string;
};
export type VehicleDetails = {
  mfrName?: string;
  vehicleModelSeriesName?: string;
  description?: string;
  constructionIntervalFrom?: string;
  constructionIntervalTo?: string;
  bodyStyle?: string;
  powerKw?: number;
  powerHp?: number;
  cylinders?: number;
  fuelType?: string;
  cylinderCapacityCcm?: number;
  driveType?: string;
  valves?: number;
  engineCode?: string;
  engineType?: string;
};
export type FluidSpec = { volumeFrom: string | null; volumeTo: string | null; viscosities: string[] };

export type OrderItem = {
  id: number;
  title: string;
  qty: number;
  price: number;
  image: string | null;
  productSlug: string | null;
  productDescription: string | null;
};
export type Order = {
  id: number;
  createdAt: string;
  status: 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
  paymentMethod: 'COD' | 'CARD';
  paymentStatus: 'PENDING' | 'REQUIRES_ACTION' | 'PAID' | 'FAILED' | 'CANCELED';
  deliveryType: 'HOME' | 'PICKUP';
  deliveryPrice: number;
  totalNet: number;
  totalGross: number;
  customer: { name: string; phone: string; email: string | null; country: string; city: string; street: string; house: number; zip: string };
  items: OrderItem[];
};

export type Address = { country: string; city: string; street: string; house: string; zip: string };

export type ServiceType = { id: number; name: string; duration: number; fileUrl: string | null };
export type AvailabilityDay = {
  date: string;
  weekday: number;
  closed: boolean;
  available: boolean;
  slots: { time: string; startDate: string; available: boolean }[];
};
export type Appointment = {
  id: number;
  status: 'ACCEPTED' | 'REJECTED' | null;
  source: 'ADMIN' | 'CLIENT';
  startDate: string;
  endDate: string;
  carNumber: string;
  name: string;
  phone: string;
  description: string;
  serviceTypeIds: number[];
  serviceTypeName: string | null;
};

export type Maintenance = {
  id: number;
  performedAt: string;
  mileage: number;
  carNumber: string;
  carBrand: string | null;
  /** Зображення авто з досьє (бекенд). */
  carImages?: string[];
  works: {
    id: number;
    description: string;
    images: string[];
    categories: { id: number; name: string; imageUrl: string | null; parent: { id: number; name: string; imageUrl: string | null } | null }[];
  }[];
};

export type ClientMessage = {
  id: number;
  scheduleId: number | null;
  kind: 'confirmation' | 'rejection' | 'reminder';
  title: string;
  body: string;
  read: boolean;
  createdAt: string;
};
