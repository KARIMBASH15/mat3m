
import React, { useState } from 'react';
import { 
  Wallet, 
  ArrowUpCircle, 
  ArrowDownCircle, 
  RefreshCw, 
  Filter, 
  Calendar,
  History,
  Download
} from 'lucide-react';
import { Voucher, VaultType, User, AppView } from '../types';
import { VAULT_NAMES } from '../constants';

interface FinanceProps {
  vouchers: Voucher[];
  setVouchers: React.Dispatch<React.SetStateAction<Voucher[]>>;
  vaultBalances: Record<VaultType, number>;
  setVaultBalances: React.Dispatch<React.SetStateAction<Record<VaultType, number>>>;
  currentUser: User;
}

const FinanceView: React.FC<FinanceProps> = ({ 
  vouchers, 
  setVouchers, 
  vaultBalances, 
  setVaultBalances, 
  currentUser 
}) => {
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [showVoucherModal, setShowVoucherModal] = useState(false);
  const [voucherType, setVoucherType] = useState<'income' | 'expense' | 'transfer'>('expense');

  const handleVoucher = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const amount = Number(formData.get('amount'));
    const fromVault = formData.get('fromVault') as VaultType;
    const toVault = formData.get('toVault') as VaultType | undefined;
    const reason = formData.get('reason') as string;

    const newVoucher: Voucher = {
      id: `voc-${Date.now()}`,
      type: voucherType,
      amount,
      reason,
      fromVault,
      toVault,
      date: new Date().toISOString(),
      createdBy: currentUser.name,
    };

    setVouchers([newVoucher, ...vouchers]);

    // Update balances
    setVaultBalances(prev => {
      const next = { ...prev };
      if (voucherType === 'income') {
        next[fromVault] += amount;
      } else if (voucherType === 'expense') {
        next[fromVault] -= amount;
      } else if (voucherType === 'transfer' && toVault) {
        next[fromVault] -= amount;
        next[toVault] += amount;
      }
      return next;
    });

    setShowVoucherModal(false);
  };

  const filteredVouchers = vouchers.filter(v => filterType === 'all' || v.type === filterType);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">إدارة الخزينة</h1>
          <p className="text-gray-500 mt-1">سجل السندات والتحويلات المالية بين الشفتات</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => { setVoucherType('income'); setShowVoucherModal(true); }}
            className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white font-bold rounded-2xl shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition"
          >
            <ArrowUpCircle className="w-5 h-5" /> سند قبض
          </button>
          <button 
            onClick={() => { setVoucherType('expense'); setShowVoucherModal(true); }}
            className="flex items-center gap-2 px-6 py-3 bg-rose-600 text-white font-bold rounded-2xl shadow-lg shadow-rose-100 hover:bg-rose-700 transition"
          >
            <ArrowDownCircle className="w-5 h-5" /> سند صرف
          </button>
          <button 
            onClick={() => { setVoucherType('transfer'); setShowVoucherModal(true); }}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-2xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition"
          >
            <RefreshCw className="w-5 h-5" /> تحويل بين الخزن
          </button>
        </div>
      </header>

      {/* Vault Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {VAULT_NAMES.map(name => (
          <div key={name} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600 opacity-20"></div>
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-indigo-50 rounded-2xl">
                <Wallet className="w-6 h-6 text-indigo-600" />
              </div>
              <span className="text-xs font-bold text-gray-400">رصيد متاح</span>
            </div>
            <h4 className="text-gray-500 font-bold mb-1">{name}</h4>
            <p className="text-3xl font-extrabold text-gray-900 tracking-tight">
              {vaultBalances[name].toLocaleString()} <span className="text-sm font-medium">ج.م</span>
            </p>
          </div>
        ))}
      </div>

      {/* Vouchers History */}
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <History className="w-5 h-5 text-gray-400" />
              سجل العمليات
            </h3>
            <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-100">
              {['all', 'income', 'expense', 'transfer'].map(t => (
                <button
                  key={t}
                  onClick={() => setFilterType(t as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${filterType === t ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
                >
                  {t === 'all' ? 'الكل' : t === 'income' ? 'قبض' : t === 'expense' ? 'صرف' : 'تحويل'}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <button className="p-3 text-gray-400 hover:text-indigo-600 transition border border-gray-100 rounded-xl"><Calendar className="w-5 h-5" /></button>
            <button className="p-3 text-gray-400 hover:text-indigo-600 transition border border-gray-100 rounded-xl"><Filter className="w-5 h-5" /></button>
            <button className="p-3 text-gray-400 hover:text-indigo-600 transition border border-gray-100 rounded-xl"><Download className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase">التاريخ</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase">النوع</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase">السبب</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase">الخزينة</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase">المبلغ</th>
                <th className="px-8 py-4 text-xs font-bold text-gray-400 uppercase">بواسطة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredVouchers.length > 0 ? filteredVouchers.map(v => (
                <tr key={v.id} className="hover:bg-gray-50 transition group">
                  <td className="px-8 py-4 text-sm text-gray-500">
                    {new Date(v.date).toLocaleDateString('ar-EG')} 
                    <span className="block text-[10px] text-gray-300">{new Date(v.date).toLocaleTimeString('ar-EG')}</span>
                  </td>
                  <td className="px-8 py-4">
                    <span className={`px-2 py-1 rounded-lg text-[10px] font-extrabold uppercase ${
                      v.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 
                      v.type === 'expense' ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-blue-700'
                    }`}>
                      {v.type === 'income' ? 'سند قبض' : v.type === 'expense' ? 'سند صرف' : 'تحويل'}
                    </span>
                  </td>
                  <td className="px-8 py-4 text-sm font-bold text-gray-700">{v.reason}</td>
                  <td className="px-8 py-4 text-sm text-gray-500">
                    {v.fromVault} 
                    {v.toVault && <span className="mx-2 text-indigo-400">→ {v.toVault}</span>}
                  </td>
                  <td className={`px-8 py-4 font-extrabold ${v.type === 'income' ? 'text-emerald-600' : v.type === 'expense' ? 'text-rose-600' : 'text-blue-600'}`}>
                    {v.type === 'expense' ? '-' : '+'}{v.amount.toLocaleString()} ج.م
                  </td>
                  <td className="px-8 py-4 text-xs text-gray-400">{v.createdBy}</td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="px-8 py-16 text-center text-gray-400">لا توجد عمليات مسجلة حالياً</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Voucher Modal */}
      {showVoucherModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl animate-in zoom-in duration-300">
            <div className={`p-6 text-white ${voucherType === 'income' ? 'bg-emerald-600' : voucherType === 'expense' ? 'bg-rose-600' : 'bg-indigo-600'}`}>
              <h3 className="text-xl font-bold flex items-center gap-2">
                {voucherType === 'income' ? <ArrowUpCircle /> : voucherType === 'expense' ? <ArrowDownCircle /> : <RefreshCw />}
                {voucherType === 'income' ? 'إصدار سند قبض جديد' : voucherType === 'expense' ? 'إصدار سند صرف جديد' : 'عملية تحويل بين الخزن'}
              </h3>
            </div>
            <form onSubmit={handleVoucher} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">المبلغ</label>
                  <input name="amount" type="number" required step="0.01" className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    {voucherType === 'transfer' ? 'من خزينة' : 'الخزينة'}
                  </label>
                  <select name="fromVault" className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none">
                    {VAULT_NAMES.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
              </div>

              {voucherType === 'transfer' && (
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">إلى خزينة</label>
                  <select name="toVault" className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none">
                    {VAULT_NAMES.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">السبب / البيان</label>
                <textarea name="reason" rows={3} required className="w-full px-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" placeholder="اكتب تفاصيل العملية هنا..."></textarea>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="submit" className={`flex-1 py-4 text-white font-bold rounded-2xl shadow-lg transition ${voucherType === 'income' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-100' : voucherType === 'expense' ? 'bg-rose-600 hover:bg-rose-700 shadow-rose-100' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-100'}`}>
                  تأكيد العملية
                </button>
                <button 
                  type="button"
                  onClick={() => setShowVoucherModal(false)}
                  className="px-8 py-4 bg-gray-100 text-gray-500 font-bold rounded-2xl hover:bg-gray-200 transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default FinanceView;
