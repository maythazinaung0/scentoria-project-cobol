import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type ScentProfile = {
  id: string;
  name: string;
  description: string | null;
  history: string | null;
  top_notes: string[];
  middle_notes: string[];
  base_notes: string[];
  image_url: string | null;
  created_at: string;
};

export type Product = {
  id: string;
  name: string;
  brand: string;
  scent_profile_id: string | null;
  description: string | null;
  image_url: string | null;
  cost_price: number;
  price_small: number;
  price_regular: number;
  stock_small: number;
  stock_regular: number;
  is_active: boolean;
  created_at: string;
  scent_profiles?: ScentProfile;
};

export type CartItem = {
  id: string;
  user_id: string;
  product_id: string;
  size: 'small' | 'regular';
  quantity: number;
  created_at: string;
  products?: Product;
};

export type Order = {
  id: string;
  user_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  customer_address: string;
  total_amount: number;
  status: 'pending' | 'processing' | 'completed' | 'cancelled';
  created_at: string;
  order_items?: OrderItem[];
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  brand: string;
  size: 'small' | 'regular';
  quantity: number;
  unit_price: number;
  created_at: string;
};

export function formatMMK(amount: number): string {
  return `${amount.toLocaleString()} MMK`;
}
