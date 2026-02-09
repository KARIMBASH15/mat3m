
import { InventoryItem, UnitType, Meal, Table, User, VaultType } from './types';

export const INITIAL_INVENTORY: InventoryItem[] = [
  { id: '1', name: 'لحم بقري', unit: UnitType.KG, currentStock: 5, costPerUnit: 300, minStockAlert: 10 },
  { id: '2', name: 'أرز بسمتي', unit: UnitType.KG, currentStock: 100, costPerUnit: 40, minStockAlert: 20 },
  { id: '3', name: 'بصل', unit: UnitType.KG, currentStock: 2, costPerUnit: 15, minStockAlert: 5 },
  { id: '4', name: 'زيت طهي', unit: UnitType.LITER, currentStock: 30, costPerUnit: 60, minStockAlert: 5 },
  { id: '5', name: 'خبز', unit: UnitType.PIECE, currentStock: 200, costPerUnit: 1, minStockAlert: 50 },
];

export const INITIAL_MEALS: Meal[] = [
  { 
    id: 'm1', 
    name: 'وجبة كبسة لحم', 
    category: 'رئيسي', 
    price: 150, 
    cost: 85, 
    ingredients: [
      { itemId: '1', amount: 0.25 },
      { itemId: '2', amount: 0.3 },
      { itemId: '3', amount: 0.05 },
    ]
  },
  { 
    id: 'm2', 
    name: 'ساندوتش برجر', 
    category: 'سريع', 
    price: 75, 
    cost: 35, 
    ingredients: [
      { itemId: '1', amount: 0.15 },
      { itemId: '5', amount: 1 },
    ]
  },
];

export const INITIAL_TABLES: Table[] = Array.from({ length: 12 }, (_, i) => ({
  id: `t${i + 1}`,
  number: i + 1,
  capacity: 4,
  status: 'available',
}));

export const INITIAL_USERS: User[] = [
  { id: 'u1', username: 'admin', name: 'مدير النظام', role: 'admin', assignedVault: VaultType.MAIN },
  { id: 'u2', username: 'cashier1', name: 'أحمد (صباحي)', role: 'cashier', assignedVault: VaultType.MORNING_SHIFT },
  { id: 'u3', username: 'cashier2', name: 'سارة (مسائي)', role: 'cashier', assignedVault: VaultType.EVENING_SHIFT },
];

export const VAULT_NAMES = [
  VaultType.MAIN,
  VaultType.MORNING_SHIFT,
  VaultType.EVENING_SHIFT
];
