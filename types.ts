
export enum AppView {
  LOGIN = 'LOGIN',
  POS = 'POS',
  INVENTORY = 'INVENTORY',
  FINANCE = 'FINANCE',
  REPORTS = 'REPORTS',
  USERS = 'USERS',
  DASHBOARD = 'DASHBOARD'
}

export enum UnitType {
  KG = 'كيلو',
  GRAM = 'جرام',
  PIECE = 'قطعة',
  LITER = 'لتر'
}

export interface InventoryItem {
  id: string;
  name: string;
  unit: UnitType;
  currentStock: number;
  costPerUnit: number;
  minStockAlert: number;
}

export interface RecipeIngredient {
  itemId: string;
  amount: number; // in unit
}

export interface Meal {
  id: string;
  name: string;
  category: string;
  price: number;
  cost: number;
  ingredients: RecipeIngredient[];
}

export interface Table {
  id: string;
  number: number;
  capacity: number;
  status: 'available' | 'occupied' | 'reserved';
  currentOrder?: Order;
}

export interface OrderItem {
  mealId: string;
  name: string;
  quantity: number;
  price: number;
  extras?: string;
}

export interface Order {
  id: string;
  tableId?: string;
  type: 'dine-in' | 'takeaway';
  items: OrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  status: 'pending' | 'completed' | 'cancelled';
  createdAt: string;
  createdBy: string;
  customerPhone?: string;
}

export enum VaultType {
  MAIN = 'الخزينة الرئيسية',
  MORNING_SHIFT = 'شفت صباحي',
  EVENING_SHIFT = 'شفت مسائي'
}

export interface Voucher {
  id: string;
  type: 'income' | 'expense' | 'transfer';
  amount: number;
  reason: string;
  fromVault: VaultType;
  toVault?: VaultType;
  date: string;
  createdBy: string;
}

export interface ShiftRecord {
  id: string;
  userId: string;
  userName: string;
  vault: VaultType;
  startTime: string;
  endTime: string;
  totalSales: number;
  transferredToMain: number;
  status: 'active' | 'closed';
}

export interface User {
  id: string;
  username: string;
  role: 'admin' | 'cashier' | 'manager';
  name: string;
  assignedVault: VaultType;
}
