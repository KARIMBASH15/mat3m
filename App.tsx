
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Store, 
  ShoppingCart, 
  Wallet, 
  PieChart, 
  Users, 
  LogOut,
  Menu,
  X
} from 'lucide-react';
import { AppView, User, InventoryItem, Meal, Table, Order, Voucher, VaultType, ShiftRecord } from './types';
import { INITIAL_INVENTORY, INITIAL_MEALS, INITIAL_TABLES, INITIAL_USERS } from './constants';
import InventoryView from './components/InventoryView';
import POSView from './components/POSView';
import FinanceView from './components/FinanceView';
import ReportsView from './components/ReportsView';
import DashboardView from './components/DashboardView';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<AppView>(AppView.LOGIN);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [meals, setMeals] = useState<Meal[]>(INITIAL_MEALS);
  const [tables, setTables] = useState<Table[]>(INITIAL_TABLES);
  const [orders, setOrders] = useState<Order[]>([]);
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [shiftRecords, setShiftRecords] = useState<ShiftRecord[]>([]);
  const [vaultBalances, setVaultBalances] = useState<Record<VaultType, number>>({
    [VaultType.MAIN]: 50000,
    [VaultType.MORNING_SHIFT]: 0,
    [VaultType.EVENING_SHIFT]: 0,
  });

  const handleLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const username = formData.get('username') as string;
    const user = INITIAL_USERS.find(u => u.username === username);
    if (user) {
      setCurrentUser(user);
      setCurrentView(AppView.DASHBOARD);
    } else {
      alert('اسم المستخدم غير صحيح');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setCurrentView(AppView.LOGIN);
    setIsSidebarOpen(false);
  };

  const handleCompleteOrder = (order: Order) => {
    setOrders([...orders, order]);
    
    // Deduct inventory
    const newInv = [...inventory];
    order.items.forEach(item => {
      const meal = meals.find(m => m.id === item.mealId);
      meal?.ingredients.forEach(ing => {
        const invItem = newInv.find(i => i.id === ing.itemId);
        if (invItem) invItem.currentStock -= (ing.amount * item.quantity);
      });
    });
    setInventory(newInv);

    // Update assigned vault balance
    const userVault = currentUser?.assignedVault || VaultType.MORNING_SHIFT;
    setVaultBalances(prev => ({
      ...prev,
      [userVault]: prev[userVault] + order.total
    }));
  };

  const handleCloseShift = () => {
    if (!currentUser) return;
    const userVault = currentUser.assignedVault;
    const amountToTransfer = vaultBalances[userVault];

    if (amountToTransfer <= 0) {
      alert("لا توجد مبيعات لتوريدها في هذه الخزينة حالياً");
      return;
    }

    const shiftId = `shift-${Date.now()}`;
    const newRecord: ShiftRecord = {
      id: shiftId,
      userId: currentUser.id,
      userName: currentUser.name,
      vault: userVault,
      startTime: new Date().toISOString(), // Mock, should track from login
      endTime: new Date().toISOString(),
      totalSales: amountToTransfer,
      transferredToMain: amountToTransfer,
      status: 'closed'
    };

    const newVoucher: Voucher = {
      id: `voc-${Date.now()}`,
      type: 'transfer',
      amount: amountToTransfer,
      reason: `توريد مبيعات شفت: ${currentUser.name}`,
      fromVault: userVault,
      toVault: VaultType.MAIN,
      date: new Date().toISOString(),
      createdBy: currentUser.name
    };

    setShiftRecords([...shiftRecords, newRecord]);
    setVouchers([...vouchers, newVoucher]);
    setVaultBalances(prev => ({
      ...prev,
      [userVault]: 0,
      [VaultType.MAIN]: prev[VaultType.MAIN] + amountToTransfer
    }));

    alert(`تم إغلاق الشفت وتوريد ${amountToTransfer.toFixed(2)} ج.م للخزينة الرئيسية`);
  };

  const NavItem = ({ view, icon: Icon, label }: { view: AppView, icon: any, label: string }) => (
    <button
      onClick={() => {
        setCurrentView(view);
        setIsSidebarOpen(false);
      }}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition duration-200 ${
        currentView === view ? 'bg-indigo-600 text-white shadow-lg' : 'text-gray-600 hover:bg-indigo-50'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span className="font-bold">{label}</span>
    </button>
  );

  if (currentView === AppView.LOGIN) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-indigo-900 px-4">
        <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
          <div className="text-center mb-8">
            <Store className="w-12 h-12 text-indigo-600 mx-auto mb-4" />
            <h1 className="text-3xl font-bold text-gray-800 tracking-tighter">ChefPOS</h1>
            <p className="text-gray-500">نظام إدارة المطعم المتكامل</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <input name="username" type="text" required className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" placeholder="اسم المستخدم" />
            <input name="password" type="password" required className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-indigo-500" placeholder="كلمة المرور" />
            <button type="submit" className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl shadow-lg hover:bg-indigo-700 transition">دخول للنظام</button>
          </form>
          <div className="mt-4 text-[10px] text-gray-400 text-center">
            استخدم: admin | cashier1 | cashier2
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)}></div>
      )}

      <aside className={`fixed inset-y-0 right-0 w-64 bg-white border-l z-50 transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} lg:relative lg:translate-x-0 flex flex-col p-4 shadow-sm`}>
        <div className="flex items-center justify-between mb-8 px-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">C</div>
            <span className="text-xl font-bold text-gray-800">ChefPOS</span>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden p-2 text-gray-400"><X className="w-6 h-6" /></button>
        </div>

        <nav className="flex-1 space-y-2">
          <NavItem view={AppView.DASHBOARD} icon={LayoutDashboard} label="لوحة التحكم" />
          <NavItem view={AppView.POS} icon={ShoppingCart} label="نقطة البيع" />
          <NavItem view={AppView.INVENTORY} icon={Store} label="المخزن والوصفات" />
          <NavItem view={AppView.FINANCE} icon={Wallet} label="الخزينة والحسابات" />
          <NavItem view={AppView.REPORTS} icon={PieChart} label="التقارير" />
          {currentUser?.role === 'admin' && <NavItem view={AppView.USERS} icon={Users} label="المستخدمين" />}
        </nav>

        <div className="mt-auto border-t pt-4">
          <div className="mb-4 px-4">
            <p className="text-xs font-bold text-gray-400">الخزينة النشطة:</p>
            <p className="text-xs font-bold text-indigo-600 truncate">{currentUser?.assignedVault}</p>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-600 font-bold hover:bg-red-50 rounded-xl transition">
            <LogOut className="w-5 h-5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="bg-white border-b px-4 py-3 flex items-center justify-between lg:hidden shadow-sm">
          <button onClick={() => setIsSidebarOpen(true)} className="p-2 text-gray-600"><Menu className="w-6 h-6" /></button>
          <span className="font-bold text-gray-800">ChefPOS</span>
          <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-700 font-bold uppercase">{currentUser?.name[0]}</div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 lg:p-8">
          <div className="max-w-7xl mx-auto h-full">
            {currentView === AppView.DASHBOARD && <DashboardView orders={orders} vouchers={vouchers} inventory={inventory} vaultBalances={vaultBalances} />}
            {currentView === AppView.POS && (
              <POSView 
                meals={meals} 
                tables={tables} 
                currentUser={currentUser!}
                onCompleteOrder={handleCompleteOrder} 
                onCloseShift={handleCloseShift}
                setTables={setTables} 
              />
            )}
            {currentView === AppView.INVENTORY && <InventoryView inventory={inventory} setInventory={setInventory} meals={meals} setMeals={setMeals} />}
            {currentView === AppView.FINANCE && <FinanceView vouchers={vouchers} setVouchers={setVouchers} vaultBalances={vaultBalances} setVaultBalances={setVaultBalances} currentUser={currentUser!} />}
            {currentView === AppView.REPORTS && <ReportsView orders={orders} vouchers={vouchers} inventory={inventory} vaultBalances={vaultBalances} shiftRecords={shiftRecords} />}
            {currentView === AppView.USERS && (
               <div className="bg-white p-6 rounded-2xl border shadow-sm">
                 <h2 className="text-xl font-bold mb-6">إدارة المستخدمين والصلاحيات</h2>
                 <div className="space-y-4">
                   {INITIAL_USERS.map(u => (
                     <div key={u.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                       <div className="flex items-center gap-4">
                         <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center font-bold text-indigo-600">{u.name[0]}</div>
                         <div>
                           <p className="font-bold">{u.name}</p>
                           <p className="text-xs text-gray-500">{u.role} | {u.username}</p>
                         </div>
                       </div>
                       <div className="text-left">
                         <p className="text-xs font-bold text-gray-400">الخزينة المعينة:</p>
                         <p className="text-sm font-bold text-indigo-600">{u.assignedVault}</p>
                       </div>
                     </div>
                   ))}
                 </div>
               </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
