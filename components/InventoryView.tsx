
import React, { useState } from 'react';
import { Package, Plus, Search, Trash2, Edit3, AlertTriangle, ChevronRight, Save } from 'lucide-react';
import { InventoryItem, Meal, UnitType, RecipeIngredient } from '../types';

interface InventoryProps {
  inventory: InventoryItem[];
  setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  meals: Meal[];
  setMeals: React.Dispatch<React.SetStateAction<Meal[]>>;
}

const InventoryView: React.FC<InventoryProps> = ({ inventory, setInventory, meals, setMeals }) => {
  const [activeTab, setActiveTab] = useState<'items' | 'meals'>('items');
  const [editingMealId, setEditingMealId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const handleAddMeal = () => {
    const id = `m-${Date.now()}`;
    const newMeal: Meal = {
      id,
      name: 'وجبة جديدة',
      category: 'عام',
      price: 0,
      cost: 0,
      ingredients: []
    };
    setMeals([...meals, newMeal]);
    setEditingMealId(id);
  };

  const updateMealRecipe = (mealId: string, itemId: string, amount: number) => {
    setMeals(prev => prev.map(m => {
      if (m.id === mealId) {
        const existing = m.ingredients.find(i => i.itemId === itemId);
        let newIngs;
        if (existing) {
          newIngs = m.ingredients.map(i => i.itemId === itemId ? { ...i, amount } : i);
        } else {
          newIngs = [...m.ingredients, { itemId, amount }];
        }
        // Recalculate cost
        const newCost = newIngs.reduce((sum, ing) => {
          const inv = inventory.find(i => i.id === ing.itemId);
          return sum + (ing.amount * (inv?.costPerUnit || 0));
        }, 0);
        return { ...m, ingredients: newIngs, cost: newCost };
      }
      return m;
    }));
  };

  const removeIngredient = (mealId: string, itemId: string) => {
    setMeals(prev => prev.map(m => {
      if (m.id === mealId) {
        const newIngs = m.ingredients.filter(i => i.itemId !== itemId);
        const newCost = newIngs.reduce((sum, ing) => {
          const inv = inventory.find(i => i.id === ing.itemId);
          return sum + (ing.amount * (inv?.costPerUnit || 0));
        }, 0);
        return { ...m, ingredients: newIngs, cost: newCost };
      }
      return m;
    }));
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">إدارة المخزن والوجبات</h1>
          <p className="text-sm text-gray-500">تكويد المواد الخام وتركيب الوجبات</p>
        </div>
        <div className="flex bg-white p-1 rounded-xl border w-full sm:w-auto">
          <button onClick={() => setActiveTab('items')} className={`flex-1 sm:px-6 py-2 rounded-lg text-xs font-bold transition ${activeTab === 'items' ? 'bg-indigo-600 text-white' : 'text-gray-500'}`}>المواد الخام</button>
          <button onClick={() => setActiveTab('meals')} className={`flex-1 sm:px-6 py-2 rounded-lg text-xs font-bold transition ${activeTab === 'meals' ? 'bg-indigo-600 text-white' : 'text-gray-500'}`}>الوجبات والوصفات</button>
        </div>
      </header>

      {activeTab === 'items' ? (
        <div className="flex flex-col lg:flex-row gap-6">
          <div className="w-full lg:w-72 bg-white p-4 rounded-2xl border h-fit shadow-sm">
            <h3 className="font-bold mb-4 flex items-center gap-2"><Plus className="w-4 h-4 text-indigo-600" /> إضافة مادة خام</h3>
            <form className="space-y-3" onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const newItem: InventoryItem = {
                id: `inv-${Date.now()}`,
                name: f.get('name') as string,
                unit: f.get('unit') as UnitType,
                currentStock: Number(f.get('stock')),
                costPerUnit: Number(f.get('cost')),
                minStockAlert: Number(f.get('alert'))
              };
              setInventory([...inventory, newItem]);
              (e.target as HTMLFormElement).reset();
            }}>
              <input name="name" required placeholder="اسم المادة (مثلا: لحم)" className="w-full px-3 py-2 border rounded-lg text-sm" />
              <div className="flex gap-2">
                <select name="unit" className="flex-1 px-3 py-2 border rounded-lg text-sm">
                  {Object.values(UnitType).map(u => <option key={u} value={u}>{u}</option>)}
                </select>
                <input name="stock" type="number" step="0.01" required placeholder="الكمية" className="flex-1 px-3 py-2 border rounded-lg text-sm" />
              </div>
              <input name="cost" type="number" step="0.01" required placeholder="تكلفة الوحدة" className="w-full px-3 py-2 border rounded-lg text-sm" />
              <input name="alert" type="number" step="0.01" required placeholder="تنبيه عند نقص عن.." className="w-full px-3 py-2 border rounded-lg text-sm border-orange-200" />
              <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-bold shadow-md">حفظ الصنف</button>
            </form>
          </div>
          
          <div className="flex-1 space-y-4">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input placeholder="بحث في الأصناف..." className="w-full pr-10 pl-4 py-2 border rounded-xl text-sm" />
            </div>
            <div className="bg-white rounded-2xl border overflow-x-auto shadow-sm">
              <table className="w-full text-right text-xs sm:text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr><th className="px-4 py-3">الصنف</th><th className="px-4 py-3">المتاح</th><th className="px-4 py-3">التكلفة</th><th className="px-4 py-3">القيمة</th><th className="px-4 py-3"></th></tr>
                </thead>
                <tbody className="divide-y">
                  {inventory.map(item => {
                    const isLow = item.currentStock <= item.minStockAlert;
                    return (
                      <tr key={item.id} className={`${isLow ? 'bg-red-50' : 'hover:bg-gray-50'}`}>
                        <td className="px-4 py-3 font-bold flex items-center gap-2">
                          {item.name}
                          {isLow && <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse" />}
                        </td>
                        <td className={`px-4 py-3 font-bold ${isLow ? 'text-red-600' : 'text-gray-600'}`}>{item.currentStock} {item.unit}</td>
                        <td className="px-4 py-3">{item.costPerUnit} ج.م</td>
                        <td className="px-4 py-3 text-indigo-600 font-bold">{(item.currentStock * item.costPerUnit).toFixed(0)} ج.م</td>
                        <td className="px-4 py-3 flex gap-2">
                          <button className="p-1 text-red-400 hover:bg-red-100 rounded" onClick={() => setInventory(inventory.filter(i => i.id !== item.id))}><Trash2 className="w-4 h-4" /></button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {meals.map(meal => (
            <div key={meal.id} className={`bg-white rounded-2xl border shadow-sm flex flex-col ${editingMealId === meal.id ? 'ring-2 ring-indigo-500' : ''}`}>
              <div className="p-4 border-b flex justify-between items-center">
                <div>
                  {editingMealId === meal.id ? (
                    <input 
                      value={meal.name} 
                      onChange={(e) => setMeals(prev => prev.map(m => m.id === meal.id ? {...m, name: e.target.value} : m))}
                      className="font-bold border rounded px-2 py-1 text-sm outline-none focus:ring-1 focus:ring-indigo-300" 
                    />
                  ) : (
                    <h4 className="font-bold text-gray-800">{meal.name}</h4>
                  )}
                  <p className="text-[10px] text-gray-400">التكلفة الإجمالية: {meal.cost.toFixed(2)} ج.م</p>
                </div>
                <button onClick={() => setEditingMealId(editingMealId === meal.id ? null : meal.id)} className="p-2 text-gray-400 hover:bg-indigo-50 rounded-lg">
                  {editingMealId === meal.id ? <Save className="w-4 h-4 text-indigo-600" /> : <Edit3 className="w-4 h-4" />}
                </button>
              </div>

              <div className="p-4 flex-1 space-y-3">
                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-gray-500">المكونات المستخدمة:</p>
                  {meal.ingredients.map(ing => {
                    const inv = inventory.find(i => i.id === ing.itemId);
                    return (
                      <div key={ing.itemId} className="flex justify-between items-center text-xs bg-gray-50 p-2 rounded-lg">
                        <span className="font-medium">{inv?.name}</span>
                        <div className="flex items-center gap-2">
                          {editingMealId === meal.id ? (
                            <input 
                              type="number" 
                              value={ing.amount} 
                              onChange={(e) => updateMealRecipe(meal.id, ing.itemId, Number(e.target.value))}
                              className="w-12 border rounded px-1 text-center" 
                            />
                          ) : (
                            <span>{ing.amount} {inv?.unit}</span>
                          )}
                          {editingMealId === meal.id && (
                            <button onClick={() => removeIngredient(meal.id, ing.itemId)} className="text-red-400"><Trash2 className="w-3 h-3" /></button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                  
                  {editingMealId === meal.id && (
                    <div className="pt-2 border-t space-y-2">
                      <p className="text-[10px] font-bold text-indigo-500">+ إضافة مكون من المخزن:</p>
                      <select 
                        onChange={(e) => e.target.value && updateMealRecipe(meal.id, e.target.value, 0.1)}
                        className="w-full text-xs border rounded p-1"
                      >
                        <option value="">اختر مادة خام..</option>
                        {inventory.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                      </select>
                    </div>
                  )}
                </div>

                <div className="pt-4 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] text-gray-400">سعر البيع:</p>
                    {editingMealId === meal.id ? (
                      <input 
                        type="number" 
                        value={meal.price} 
                        onChange={(e) => setMeals(prev => prev.map(m => m.id === meal.id ? {...m, price: Number(e.target.value)} : m))}
                        className="font-bold text-lg text-indigo-600 w-20 border rounded px-1" 
                      />
                    ) : (
                      <p className="font-extrabold text-lg text-indigo-600">{meal.price} ج.م</p>
                    )}
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] text-gray-400">نسبة الربح:</p>
                    <p className="font-bold text-green-600 text-sm">{meal.price > 0 ? (((meal.price - meal.cost) / meal.price) * 100).toFixed(0) : 0}%</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
          <button 
            onClick={handleAddMeal}
            className="border-2 border-dashed rounded-2xl p-8 text-gray-300 flex flex-col items-center justify-center gap-2 hover:border-indigo-200 hover:text-indigo-300 transition"
          >
            <Plus className="w-10 h-10" />
            <span className="font-bold">إضافة وجبة / وصفة جديدة</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default InventoryView;
