
import React, { useState, useMemo } from 'react';
import { 
  PieChart, 
  Download, 
  Filter, 
  Calendar, 
  TrendingUp, 
  DollarSign, 
  Activity, 
  History, 
  ArrowRightLeft, 
  UserCheck,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  User as UserIcon,
  Tag
} from 'lucide-react';
import { Order, Voucher, InventoryItem, VaultType, ShiftRecord } from '../types';

interface ReportsProps {
  orders: Order[];
  vouchers: Voucher[];
  inventory: InventoryItem[];
  vaultBalances: Record<VaultType, number>;
  shiftRecords: ShiftRecord[];
}

type LogEntry = {
  id: string;
  date: string;
  type: 'مبيع' | 'سند قبض' | 'سند صرف' | 'تحويل خزنة' | 'تقفيل شفت';
  amount: number;
  user: string;
  details: string;
  color: string;
};

const ReportsView: React.FC<ReportsProps> = ({ orders, vouchers, inventory, vaultBalances, shiftRecords }) => {
  const [activeTab, setActiveTab] = useState<'pnl' | 'logs'>('pnl');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterUser, setFilterUser] = useState('الكل');
  const [filterType, setFilterType] = useState('الكل');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // --- Profit & Loss Logic ---
  const pnlStats = useMemo(() => {
    // 1. Total Sales (Revenue)
    const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);

    // 2. Cost of Goods Sold (COGS)
    // In a real app, we'd use the meal cost at the time of order.
    // For this demo, we'll approximate based on current meal costs.
    const totalCOGS = orders.reduce((sum, order) => {
      return sum + order.items.reduce((orderSum, item) => orderSum + (item.price * 0.6 * item.quantity), 0); // Assuming 60% cost for demo
    }, 0);

    // 3. Vouchers (Income & Expenses)
    const totalIncomeVouchers = vouchers.filter(v => v.type === 'income').reduce((sum, v) => sum + v.amount, 0);
    const totalExpenses = vouchers.filter(v => v.type === 'expense').reduce((sum, v) => sum + v.amount, 0);

    const grossProfit = totalRevenue - totalCOGS;
    const netProfit = grossProfit + totalIncomeVouchers - totalExpenses;

    return { totalRevenue, totalCOGS, totalIncomeVouchers, totalExpenses, grossProfit, netProfit };
  }, [orders, vouchers]);

  // --- Logs Logic ---
  const allLogs = useMemo(() => {
    const logs: LogEntry[] = [];

    // Add Orders
    orders.forEach(o => logs.push({
      id: o.id,
      date: o.createdAt,
      type: 'مبيع',
      amount: o.total,
      user: o.createdBy,
      details: `طلب ${o.type === 'dine-in' ? 'صالة' : 'تيك أوي'} - ${o.items.length} أصناف`,
      color: 'text-indigo-600'
    }));

    // Add Vouchers
    vouchers.forEach(v => logs.push({
      id: v.id,
      date: v.date,
      type: v.type === 'income' ? 'سند قبض' : v.type === 'expense' ? 'سند صرف' : 'تحويل خزنة',
      amount: v.amount,
      user: v.createdBy,
      details: v.reason,
      color: v.type === 'income' ? 'text-emerald-600' : v.type === 'expense' ? 'text-rose-600' : 'text-amber-600'
    }));

    // Add Shift Closings
    shiftRecords.forEach(s => logs.push({
      id: s.id,
      date: s.endTime,
      type: 'تقفيل شفت',
      amount: s.transferredToMain,
      user: s.userName,
      details: `تقفيل ${s.vault} وتوريد للرئيسية`,
      color: 'text-blue-600'
    }));

    return logs.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [orders, vouchers, shiftRecords]);

  // --- Filtering Logic ---
  const filteredLogs = useMemo(() => {
    return allLogs.filter(log => {
      const matchSearch = log.details.includes(searchQuery) || log.id.includes(searchQuery);
      const matchUser = filterUser === 'الكل' || log.user === filterUser;
      const matchType = filterType === 'الكل' || log.type === filterType;
      
      const logDate = new Date(log.date).toISOString().split('T')[0];
      const matchDateFrom = !dateFrom || logDate >= dateFrom;
      const matchDateTo = !dateTo || logDate <= dateTo;

      return matchSearch && matchUser && matchType && matchDateFrom && matchDateTo;
    });
  }, [allLogs, searchQuery, filterUser, filterType, dateFrom, dateTo]);

  const uniqueUsers = Array.from(new Set(allLogs.map(l => l.user)));
  const logTypes = ['مبيع', 'سند قبض', 'سند صرف', 'تحويل خزنة', 'تقفيل شفت'];

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">التقارير المالية المتقدمة</h1>
          <p className="text-sm text-gray-500">تحليل الأرباح والخسائر وسجلات النشاط</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl border shadow-sm">
          <button 
            onClick={() => setActiveTab('pnl')} 
            className={`flex-1 sm:px-8 py-2 rounded-lg text-xs font-bold transition ${activeTab === 'pnl' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            الأرباح والخسائر
          </button>
          <button 
            onClick={() => setActiveTab('logs')} 
            className={`flex-1 sm:px-8 py-2 rounded-lg text-xs font-bold transition ${activeTab === 'logs' ? 'bg-indigo-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            سجل العمليات
          </button>
        </div>
      </header>

      {activeTab === 'pnl' ? (
        <div className="space-y-8">
          {/* Dashboard Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <SummaryCard title="إجمالي المبيعات" value={pnlStats.totalRevenue} subValue="Revenue" icon={TrendingUp} color="indigo" />
            <SummaryCard title="تكلفة المبيعات" value={pnlStats.totalCOGS} subValue="COGS (Estimated)" icon={Activity} color="amber" />
            <SummaryCard title="المصروفات التشغيلية" value={pnlStats.totalExpenses} subValue="Expenses" icon={DollarSign} color="rose" />
            <SummaryCard title="صافي الربح" value={pnlStats.netProfit} subValue="Net Income" icon={Activity} color="emerald" highlight />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border shadow-sm">
              <h3 className="font-bold mb-6 flex items-center gap-2">
                <PieChart className="w-5 h-5 text-indigo-600" /> تحليل الأرباح
              </h3>
              <div className="space-y-4">
                <ProgressRow label="إجمالي المبيعات" value={pnlStats.totalRevenue} total={pnlStats.totalRevenue} color="bg-indigo-500" />
                <ProgressRow label="إجمالي التكاليف" value={pnlStats.totalCOGS} total={pnlStats.totalRevenue} color="bg-amber-500" />
                <ProgressRow label="صافي الربح" value={pnlStats.netProfit} total={pnlStats.totalRevenue} color="bg-emerald-500" />
              </div>
              <div className="mt-8 pt-6 border-t">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-500 font-medium">هامش الربح الإجمالي:</span>
                  <span className="font-bold text-indigo-600">
                    {((pnlStats.grossProfit / pnlStats.totalRevenue) * 100 || 0).toFixed(1)}%
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border shadow-sm flex flex-col justify-center text-center space-y-4">
              <div className={`mx-auto w-20 h-20 rounded-full flex items-center justify-center ${pnlStats.netProfit >= 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                {pnlStats.netProfit >= 0 ? <ArrowUpRight className="w-10 h-10" /> : <ArrowDownRight className="w-10 h-10" />}
              </div>
              <div>
                <h4 className="text-2xl font-black text-gray-800">{pnlStats.netProfit.toLocaleString()} ج.م</h4>
                <p className="text-sm text-gray-400 font-medium">صافي النتيجة المالية للفترة الحالية</p>
              </div>
              <button className="flex items-center justify-center gap-2 py-3 border border-indigo-100 bg-indigo-50 text-indigo-600 rounded-xl font-bold hover:bg-indigo-100 transition">
                <Download className="w-4 h-4" /> تحميل التقرير المالي المفصل
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Advanced Filter Bar */}
          <div className="bg-white p-4 rounded-2xl border shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 flex items-center gap-1"><Search className="w-3 h-3" /> بحث</label>
              <input 
                type="text" 
                placeholder="رقم الفاتورة أو البيان.." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-xs outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 flex items-center gap-1"><UserIcon className="w-3 h-3" /> المستخدم</label>
              <select 
                value={filterUser} 
                onChange={(e) => setFilterUser(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-xs outline-none"
              >
                <option value="الكل">الكل</option>
                {uniqueUsers.map(u => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 flex items-center gap-1"><Tag className="w-3 h-3" /> النوع</label>
              <select 
                value={filterType} 
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-xs outline-none"
              >
                <option value="الكل">الكل</option>
                {logTypes.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 flex items-center gap-1"><Calendar className="w-3 h-3" /> من</label>
              <input 
                type="date" 
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-xs outline-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 flex items-center gap-1"><Calendar className="w-3 h-3" /> إلى</label>
              <input 
                type="date" 
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-xs outline-none"
              />
            </div>
          </div>

          {/* Logs Table */}
          <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs sm:text-sm">
                <thead className="bg-gray-50 border-b text-gray-400 font-bold">
                  <tr>
                    <th className="px-6 py-4">التاريخ والوقت</th>
                    <th className="px-6 py-4">النوع</th>
                    <th className="px-6 py-4">البيان / التفاصيل</th>
                    <th className="px-6 py-4">بواسطة</th>
                    <th className="px-6 py-4">المبلغ</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filteredLogs.length > 0 ? filteredLogs.map(log => (
                    <tr key={log.id} className="hover:bg-gray-50 transition">
                      <td className="px-6 py-4 font-medium">
                        {new Date(log.date).toLocaleDateString('ar-EG')}
                        <span className="block text-[10px] text-gray-400">{new Date(log.date).toLocaleTimeString('ar-EG')}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${log.color.replace('text-', 'border-').replace('600', '200')} ${log.color.replace('text-', 'bg-').replace('600', '50')}`}>
                          {log.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-700 max-w-xs truncate">{log.details}</td>
                      <td className="px-6 py-4 font-medium text-gray-500">{log.user}</td>
                      <td className={`px-6 py-4 font-black ${log.color}`}>{log.amount.toLocaleString()} ج.م</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-20 text-center text-gray-300 italic">
                        <History className="w-12 h-12 mx-auto mb-4 opacity-10" />
                        لا توجد نتائج مطابقة لبحثك
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const SummaryCard = ({ title, value, subValue, icon: Icon, color, highlight }: any) => {
  const colorMap: any = {
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100'
  };

  return (
    <div className={`p-6 rounded-2xl border bg-white shadow-sm flex items-center gap-4 transition hover:shadow-md ${highlight ? 'ring-2 ring-emerald-500 ring-offset-2' : ''}`}>
      <div className={`p-4 rounded-xl ${colorMap[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{title}</p>
        <p className={`text-xl font-black ${highlight ? 'text-emerald-600' : 'text-gray-800'}`}>{value.toLocaleString()} <span className="text-xs">ج.م</span></p>
        <p className="text-[9px] text-gray-300 font-bold">{subValue}</p>
      </div>
    </div>
  );
};

const ProgressRow = ({ label, value, total, color }: any) => {
  const percentage = (value / total) * 100 || 0;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-xs font-bold">
        <span className="text-gray-600">{label}</span>
        <span className="text-gray-900">{value.toLocaleString()} ج.م</span>
      </div>
      <div className="w-full h-2 bg-gray-50 rounded-full overflow-hidden border">
        <div className={`h-full ${color} transition-all duration-700`} style={{ width: `${Math.min(100, percentage)}%` }}></div>
      </div>
    </div>
  );
};

export default ReportsView;
