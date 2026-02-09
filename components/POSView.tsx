
import React, { useState } from 'react';
import { 
  Users, 
  Utensils, 
  Package, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus,
  CheckCircle2,
  Printer,
  MessageSquare,
  Search,
  X,
  History,
  Lock
} from 'lucide-react';
import { Meal, Table, Order, OrderItem, User, VaultType, Voucher } from '../types';

interface POSProps {
  meals: Meal[];
  tables: Table[];
  currentUser: User;
  onCompleteOrder: (order: Order) => void;
  onCloseShift: (amount: number) => void;
  setTables: React.Dispatch<React.SetStateAction<Table[]>>;
}

const POSView: React.FC<POSProps> = ({ meals, tables, currentUser, onCompleteOrder, onCloseShift, setTables }) => {
  const [activeBills, setActiveBills] = useState<{id: string, cart: OrderItem[], type: 'dine-in'|'takeaway', tableId?: string}[]>([
    { id: 'Bill-1', cart: [], type: 'takeaway' }
  ]);
  const [activeBillId, setActiveBillId] = useState('Bill-1');
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  // Fallback to first bill if activeBillId is not found to prevent "Cannot read properties of undefined (reading 'cart')"
  const currentBill = activeBills.find(b => b.id === activeBillId) || activeBills[0] || { id: 'fallback', cart: [], type: 'takeaway' };
  
  const filteredMeals = meals.filter(m => m.name.includes(searchQuery));
  const subtotal = currentBill.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.14;
  const total = subtotal + tax;

  const addToCart = (meal: Meal) => {
    setActiveBills(prev => prev.map(bill => {
      if (bill.id === activeBillId) {
        const existing = bill.cart.find(item => item.mealId === meal.id);
        const newCart = existing 
          ? bill.cart.map(item => item.mealId === meal.id ? { ...item, quantity: item.quantity + 1 } : item)
          : [...bill.cart, { mealId: meal.id, name: meal.name, price: meal.price, quantity: 1 }];
        return { ...bill, cart: newCart };
      }
      return bill;
    }));
  };

  const updateQty = (mealId: string, delta: number) => {
    setActiveBills(prev => prev.map(bill => {
      if (bill.id === activeBillId) {
        return { ...bill, cart: bill.cart.map(it => it.mealId === mealId ? {...it, quantity: Math.max(1, it.quantity + delta)} : it)};
      }
      return bill;
    }));
  };

  const removeItem = (mealId: string) => {
    setActiveBills(prev => prev.map(bill => {
      if (bill.id === activeBillId) {
        return { ...bill, cart: bill.cart.filter(it => it.mealId !== mealId)};
      }
      return bill;
    }));
  };

  const addNewBill = () => {
    const id = `Bill-${Date.now()}`;
    setActiveBills([...activeBills, { id, cart: [], type: 'takeaway' }]);
    setActiveBillId(id);
  };

  const removeBill = (id: string) => {
    if (activeBills.length === 1) return;
    const filtered = activeBills.filter(b => b.id !== id);
    setActiveBills(filtered);
    // If the active bill is the one being removed, switch to the first available bill
    if (activeBillId === id) {
      setActiveBillId(filtered[0].id);
    }
  };

  const handleCheckout = () => {
    if (currentBill.cart.length === 0) return;
    if (currentBill.type === 'dine-in' && !selectedTable) { alert('اختر طاولة'); return; }

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      tableId: selectedTable?.id,
      type: currentBill.type,
      items: currentBill.cart,
      subtotal, tax, total,
      status: 'completed',
      createdAt: new Date().toISOString(),
      createdBy: currentUser.name
    };

    onCompleteOrder(newOrder);
    setLastOrder(newOrder);
    setShowInvoiceModal(true);

    if (selectedTable) setTables(prev => prev.map(t => t.id === selectedTable.id ? { ...t, status: 'available' } : t));
    
    // Remove completed bill and create new if needed
    if (activeBills.length > 1) {
      removeBill(activeBillId);
    } else {
      const newId = `Bill-${Date.now()}`;
      setActiveBills([{ id: newId, cart: [], type: 'takeaway' }]);
      setActiveBillId(newId); // Crucial: update activeBillId to match the new bill
    }
    setIsCartOpen(false);
  };

  return (
    <div className="relative h-full flex flex-col lg:flex-row gap-6">
      <div className="flex-1 flex flex-col gap-4 overflow-hidden">
        {/* Bill Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {activeBills.map((bill, index) => (
            <div key={bill.id} className="flex items-center">
               <button 
                onClick={() => setActiveBillId(bill.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold border transition ${activeBillId === bill.id ? 'bg-indigo-600 text-white border-indigo-600 shadow-md' : 'bg-white text-gray-500 border-gray-100'}`}
              >
                <span>فاتورة {index + 1}</span>
                {bill.cart.length > 0 && <span className="w-2 h-2 rounded-full bg-orange-400"></span>}
              </button>
              <button onClick={() => removeBill(bill.id)} className="p-1 -mr-2 z-10 text-gray-400 hover:text-red-500"><X className="w-4 h-4" /></button>
            </div>
          ))}
          <button onClick={addNewBill} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition"><Plus className="w-5 h-5" /></button>
          
          <div className="mr-auto">
            <button 
              onClick={() => {
                if(confirm("هل أنت متأكد من تقفيل الشفت وتوريد النقدية؟")) {
                  onCloseShift(0); // App component will calculate total
                }
              }}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-white rounded-xl font-bold text-xs hover:bg-amber-600 transition shadow-sm"
            >
              <Lock className="w-4 h-4" /> تقفيل الشفت
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input 
              type="text" placeholder="ابحث..." value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pr-10 pl-4 py-2 border rounded-xl focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex bg-white p-1 rounded-xl border w-full sm:w-auto">
            <button 
              onClick={() => setActiveBills(prev => prev.map(b => b.id === activeBillId ? {...b, type: 'dine-in'} : b))}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-bold transition ${currentBill.type === 'dine-in' ? 'bg-indigo-600 text-white' : 'text-gray-500'}`}
            >
              صالة
            </button>
            <button 
              onClick={() => setActiveBills(prev => prev.map(b => b.id === activeBillId ? {...b, type: 'takeaway'} : b))}
              className={`flex-1 sm:flex-none px-4 py-2 rounded-lg text-sm font-bold transition ${currentBill.type === 'takeaway' ? 'bg-indigo-600 text-white' : 'text-gray-500'}`}
            >
              تيك أوي
            </button>
          </div>
        </div>

        {currentBill.type === 'dine-in' && (
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 overflow-x-auto pb-2">
            {tables.map(table => (
              <button
                key={table.id}
                onClick={() => setSelectedTable(table)}
                className={`p-2 rounded-xl border-2 text-center transition ${selectedTable?.id === table.id ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'bg-white text-gray-600 border-gray-100 shadow-sm'}`}
              >
                <span className="text-xs font-bold block whitespace-nowrap">ط {table.number}</span>
              </button>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3 overflow-y-auto pr-1">
          {filteredMeals.map(meal => (
            <button key={meal.id} onClick={() => addToCart(meal)} className="bg-white p-3 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition text-center flex flex-col items-center">
              <img src={`https://picsum.photos/seed/${meal.id}/150/150`} alt={meal.name} className="w-full h-24 object-cover rounded-xl mb-2" />
              <h4 className="font-bold text-gray-800 text-xs sm:text-sm truncate w-full">{meal.name}</h4>
              <p className="text-indigo-600 font-bold text-xs">{meal.price} ج.م</p>
            </button>
          ))}
        </div>
      </div>

      {/* Cart Button */}
      <button onClick={() => setIsCartOpen(true)} className="lg:hidden fixed bottom-6 left-6 w-16 h-16 bg-indigo-600 text-white rounded-full shadow-2xl flex items-center justify-center z-30">
        <ShoppingCart className="w-7 h-7" />
        {currentBill.cart.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-white">{currentBill.cart.reduce((a, b) => a + b.quantity, 0)}</span>}
      </button>

      {/* Cart Container */}
      <div className={`fixed inset-0 lg:relative lg:inset-auto z-50 lg:z-0 lg:w-80 bg-white flex flex-col transition-transform duration-300 transform ${isCartOpen ? 'translate-y-0' : 'translate-y-full lg:translate-y-0'}`}>
        <div className="p-4 border-b flex justify-between items-center bg-gray-50 lg:bg-transparent">
          <h3 className="text-lg font-bold">الطلب الحالي</h3>
          <button onClick={() => setIsCartOpen(false)} className="lg:hidden p-2 text-gray-500"><X className="w-6 h-6" /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {currentBill.cart.length === 0 ? <div className="text-center text-gray-400 py-10">السلة فارغة</div> : currentBill.cart.map(item => (
            <div key={item.mealId} className="flex gap-3 items-center bg-gray-50 p-2 rounded-xl">
              <div className="flex-1"><p className="text-sm font-bold">{item.name}</p><p className="text-xs text-indigo-600 font-bold">{item.price} ج.م</p></div>
              <div className="flex items-center gap-2">
                <button onClick={() => updateQty(item.mealId, -1)} className="p-1 bg-white border rounded"><Minus className="w-3 h-3" /></button>
                <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                <button onClick={() => updateQty(item.mealId, 1)} className="p-1 bg-white border rounded"><Plus className="w-3 h-3" /></button>
                <button onClick={() => removeItem(item.mealId)} className="p-1 text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
        <div className="p-4 border-t bg-gray-50 space-y-3">
          <div className="flex justify-between text-sm"><span>الإجمالي (شامل الضريبة)</span><span className="font-bold text-indigo-600">{total.toFixed(2)} ج.م</span></div>
          <button disabled={currentBill.cart.length === 0} onClick={handleCheckout} className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl disabled:bg-gray-300">إتمام الطلب</button>
        </div>
      </div>

      {showInvoiceModal && lastOrder && (
        <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 space-y-4">
            <div className="text-center text-green-600"><CheckCircle2 className="w-12 h-12 mx-auto mb-2" /><h3 className="text-xl font-bold">تم بنجاح</h3></div>
            <div className="border-y py-3 text-sm space-y-1 text-gray-600">
              <div className="flex justify-between"><span>رقم الفاتورة:</span><span className="font-bold">{lastOrder.id.slice(-5)}</span></div>
              <div className="flex justify-between"><span>الإجمالي:</span><span className="font-bold">{lastOrder.total.toFixed(2)} ج.م</span></div>
              <div className="flex justify-between"><span>الكاشير:</span><span className="font-bold">{lastOrder.createdBy}</span></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <button className="flex items-center justify-center gap-2 py-2 border rounded-xl text-xs"><Printer className="w-4 h-4" /> طباعة</button>
              <button onClick={() => window.open(`https://wa.me/?text=فاتورتك من ChefPOS: ${lastOrder.total} ج.م`)} className="flex items-center justify-center gap-2 py-2 bg-green-600 text-white rounded-xl text-xs"><MessageSquare className="w-4 h-4" /> واتساب</button>
            </div>
            <button onClick={() => setShowInvoiceModal(false)} className="w-full py-2 text-gray-400 text-sm font-bold">إغلاق</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default POSView;
