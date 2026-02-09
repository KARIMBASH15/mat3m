
import React from 'react';
import { 
  TrendingUp, 
  ShoppingCart, 
  Wallet, 
  AlertTriangle
} from 'lucide-react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import { Order, Voucher, InventoryItem, VaultType } from '../types';

interface DashboardProps {
  orders: Order[];
  vouchers: Voucher[];
  inventory: InventoryItem[];
  vaultBalances: Record<VaultType, number>;
}

const DashboardView: React.FC<DashboardProps> = ({ orders, vouchers, inventory, vaultBalances }) => {
  const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
  const totalExpenses = vouchers.filter(v => v.type === 'expense').reduce((sum, v) => sum + v.amount, 0);
  const lowStockItems = inventory.filter(i => i.currentStock <= i.minStockAlert);

  const salesData = orders.slice(-7).map(o => ({
    name: new Date(o.createdAt).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    sales: o.total
  }));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-gray-900">نظرة عامة</h1>
        <p className="text-sm text-gray-500">ملخص نشاط المطعم اليوم</p>
      </header>

      {/* Grid adjusting from 1 to 2 to 4 columns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={ShoppingCart} label="المبيعات" value={`${totalSales} ج.م`} color="indigo" />
        <StatCard icon={Wallet} label="المصروفات" value={`${totalExpenses} ج.م`} color="red" />
        <StatCard icon={TrendingUp} label="الأرباح" value={`${totalSales - totalExpenses} ج.م`} color="green" />
        <StatCard icon={AlertTriangle} label="نواقص" value={`${lowStockItems.length}`} color="amber" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white p-4 rounded-2xl border shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-600" /> مبيعات الساعات الأخيرة
          </h3>
          <div className="h-48 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" fontSize={10} hide={salesData.length === 0} />
                <YAxis fontSize={10} />
                <Tooltip />
                <Line type="monotone" dataKey="sales" stroke="#4f46e5" strokeWidth={3} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b bg-gray-50">
            <h3 className="font-bold text-sm">نواقص المخزن</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-sm">
              <thead className="bg-gray-50 text-gray-400">
                <tr><th className="px-4 py-2">الصنف</th><th className="px-4 py-2">المتاح</th></tr>
              </thead>
              <tbody className="divide-y">
                {lowStockItems.length > 0 ? lowStockItems.map(item => (
                  <tr key={item.id}>
                    <td className="px-4 py-2 font-medium">{item.name}</td>
                    <td className="px-4 py-2 text-red-500 font-bold">{item.currentStock} {item.unit}</td>
                  </tr>
                )) : (
                  <tr><td colSpan={2} className="px-4 py-6 text-center text-gray-300">لا يوجد نواقص</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon: Icon, label, value, color }: any) => {
  const colors: any = {
    indigo: 'bg-indigo-50 text-indigo-600',
    red: 'bg-red-50 text-red-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600'
  };
  return (
    <div className="bg-white p-4 rounded-2xl border shadow-sm flex items-center gap-4">
      <div className={`p-3 rounded-xl ${colors[color]}`}><Icon className="w-6 h-6" /></div>
      <div>
        <p className="text-xs text-gray-500 font-medium">{label}</p>
        <p className="text-lg font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
};

export default DashboardView;
