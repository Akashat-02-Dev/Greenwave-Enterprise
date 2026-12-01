export type UserRole =
  | 'buyer'
  | 'supplier'
  | 'manufacturer'
  | 'distributor'
  | 'sales_manager'
  | 'operations_manager'
  | 'admin'
  | 'super_admin';

export type BuyerApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';

export interface Company {
  id: string;
  name: string;
  company_type: 'buyer' | 'supplier' | 'manufacturer' | 'distributor' | 'internal';
  country_code: string;
  iso_currency: string;
  tax_id: string | null;
  verification_status: BuyerApprovalStatus;
  created_at: string;
}

export type ProductCategory = 
  | 'sustainable_bags' 
  | 'biodegradable' 
  | 'naturadine' 
  | (string & {});

export type ProductMaterial = 
  | 'jute' 
  | 'juco' 
  | 'cotton' 
  | 'canvas' 
  | 'hemp' 
  | 'hessian' 
  | 'vegetable_starch' 
  | 'areca' 
  | 'bagasse' 
  | 'bamboo'
  | (string & {});

export interface CategoryDefinition {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  created_at?: string;
}

export interface MaterialDefinition {
  id: string;
  name: string;
  slug: string;
  origin?: string;
  compostability?: string;
  description?: string;
  created_at?: string;
}

export type StockStatus = 'in_stock' | 'low_stock' | 'out_of_stock';
export type OrderStatus = 'pending' | 'manufacturing' | 'shipped' | 'delivered';

export interface Profile {
  id: string;
  role: UserRole;
  username?: string;
  company_name: string;
  contact_name: string | null;
  abn: string | null;
  approval_status?: BuyerApprovalStatus;
  created_at: string;
}

export interface BulkPricingTier {
  id: string;
  product_id: string;
  min_qty: number;
  max_qty: number | null; // null represents infinity
  price_per_unit: number;
  created_at?: string;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  material: ProductMaterial;
  available_materials?: string[];
  description: string;
  base_price: number;
  moq: number;
  stock_status: StockStatus;
  image_url: string | null;
  is_active: boolean;
  lead_time?: string;
  certifications?: string[];
  created_at?: string;
  bulk_pricing_tiers?: BulkPricingTier[];
}

export interface ShippingAddress {
  recipient_name: string;
  company_name: string;
  abn?: string;
  street_address: string;
  unit_suite?: string;
  suburb_city: string;
  state: 'NSW' | 'VIC' | 'QLD' | 'WA' | 'SA' | 'TAS' | 'ACT' | 'NT';
  postcode: string;
  phone: string;
  delivery_notes?: string;
}

export interface Order {
  id: string;
  buyer_id: string;
  status: OrderStatus;
  total_amount: number;
  shipping_address: ShippingAddress;
  tracking_number: string | null;
  created_at: string;
  profiles?: Profile;
  order_items?: OrderItem[];
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  custom_design_path: string | null;
  custom_instructions: string | null;
  created_at?: string;
  products?: Product;
}
