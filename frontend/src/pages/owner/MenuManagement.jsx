import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Eye, EyeOff, LayoutGrid, List, GripVertical, ChevronDown, ChevronUp, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function MenuManagement() {
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [categoryNameInput, setCategoryNameInput] = useState('');
  
  // Item Modal State
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({
    name: '',
    price: '',
    description: '',
    dietType: 'veg',
    isAvailable: true,
    image: null
  });
  const [savingItem, setSavingItem] = useState(false);

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const catRes = await axios.get('/api/menu/categories', { withCredentials: true });
      setCategories(catRes.data);
      if (catRes.data.length > 0) {
        setActiveCategory(catRes.data[0]);
        fetchItems(catRes.data[0]._id);
      }
    } catch (err) {
      console.error('Fetch menu failed', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async (catId) => {
    try {
      const itemRes = await axios.get(`/api/menu/items?categoryId=${catId}`, { withCredentials: true });
      setItems(itemRes.data);
    } catch (err) {
      console.error('Fetch items failed', err);
    }
  };

  const handleAddCategory = async () => {
    if (!categoryNameInput.trim()) return;
    try {
      const res = await axios.post('/api/menu/categories', { name: categoryNameInput }, { withCredentials: true });
      setCategories([...categories, res.data]);
      setCategoryNameInput('');
      setIsEditingCategory(false);
    } catch (err) {
      alert('Failed to add category');
    }
  };

  const toggleCategoryVisibility = async (cat) => {
    try {
      await axios.patch(`/api/menu/categories/${cat._id}/toggle`, {}, { withCredentials: true });
      setCategories(categories.map(c => c._id === cat._id ? { ...c, isVisible: !c.isVisible } : c));
    } catch (err) {
      alert('Failed to toggle visibility');
    }
  };

  const handleAddItemClick = () => {
    setEditingItem(null);
    setItemForm({
      name: '',
      price: '',
      description: '',
      dietType: 'veg',
      isAvailable: true,
      image: null
    });
    setShowItemModal(true);
  };

  const handleEditClick = (item) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      price: item.price,
      description: item.description || '',
      dietType: item.dietType,
      isAvailable: item.isAvailable,
      image: null
    });
    setShowItemModal(true);
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      await axios.delete(`/api/menu/items/${itemId}`, { withCredentials: true });
      setItems(items.filter(i => i._id !== itemId));
    } catch (err) {
      alert('Failed to delete item');
    }
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!activeCategory) return;
    
    setSavingItem(true);
    try {
      const formData = new FormData();
      formData.append('name', itemForm.name);
      formData.append('price', itemForm.price);
      formData.append('description', itemForm.description);
      formData.append('dietType', itemForm.dietType);
      formData.append('isAvailable', itemForm.isAvailable);
      formData.append('categoryId', activeCategory._id);
      if (itemForm.image) {
        formData.append('image', itemForm.image);
      }

      if (editingItem) {
        const res = await axios.put(`/api/menu/items/${editingItem._id}`, formData, { 
          headers: { 'Content-Type': 'multipart/form-data' },
          withCredentials: true 
        });
        setItems(items.map(i => i._id === editingItem._id ? res.data : i));
      } else {
        const res = await axios.post('/api/menu/items', formData, { 
          headers: { 'Content-Type': 'multipart/form-data' },
          withCredentials: true 
        });
        setItems([...items, res.data]);
      }
      setShowItemModal(false);
    } catch (err) {
      alert('Failed to save item');
    } finally {
      setSavingItem(false);
    }
  };

  if (loading) return <div className="p-8 text-brand-brown/40">Opening your menu...</div>;

  return (
    <>
      <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar: Categories */}
      <div className="lg:w-1/3 space-y-6">
        <div className="bg-white border border-beige-200 p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl heading-font">Categories</h3>
            <button onClick={() => setIsEditingCategory(true)} className="p-1.5 bg-brand-orange/10 text-brand-orange hover:bg-brand-orange transition rounded-sm hover:text-white">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            {categories.map((cat) => (
              <div 
                key={cat._id}
                onClick={() => { setActiveCategory(cat); fetchItems(cat._id); }}
                className={`group px-4 py-3 border flex items-center justify-between cursor-pointer transition-all ${activeCategory?._id === cat._id ? 'bg-brand-brown text-beige-50 border-brand-brown shadow-md' : 'bg-beige-50/30 border-beige-200 hover:border-brand-orange/40 text-brand-brown'}`}
              >
                <div className="flex items-center gap-3">
                  <GripVertical className="w-4 h-4 opacity-20" />
                  <span className="font-bold text-xs uppercase tracking-widest">{cat.name}</span>
                </div>
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                   <button onClick={(e) => { e.stopPropagation(); toggleCategoryVisibility(cat); }} className="p-1 hover:text-brand-orange">
                     {cat.isVisible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                   </button>
                </div>
              </div>
            ))}
          </div>

          <AnimatePresence>
            {isEditingCategory && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-6 pt-6 border-t border-beige-200 overflow-hidden">
                 <input 
                  type="text" 
                  value={categoryNameInput} 
                  onChange={e => setCategoryNameInput(e.target.value)} 
                  placeholder="New Section Name" 
                  className="w-full bg-beige-50 border border-beige-200 p-3 text-xs font-bold uppercase tracking-widest outline-none focus:border-brand-orange mb-3"
                 />
                 <div className="flex gap-2">
                   <button onClick={handleAddCategory} className="flex-1 bg-brand-orange text-white py-2 text-[10px] font-bold uppercase tracking-widest">Create</button>
                   <button onClick={() => setIsEditingCategory(false)} className="flex-1 border border-beige-200 text-brand-brown/50 py-2 text-[10px] font-bold uppercase tracking-widest">Cancel</button>
                 </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <div className="bg-brand-orange text-white p-6 shadow-inner relative overflow-hidden">
          <h4 className="font-bold text-sm mb-2 relative z-10 uppercase tracking-widest">Organize Menu</h4>
          <p className="text-[10px] leading-relaxed relative z-10 opacity-90">Manage your menu categories and items. Changes will reflect instantly on your public menu.</p>
          <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-white/10 rounded-full"></div>
        </div>
      </div>

      {/* Main Content: Items */}
      <div className="lg:w-2/3 space-y-6">
        <div className="flex justify-between items-center bg-white p-6 border border-beige-200 shadow-sm">
           <div>
              <h3 className="text-2xl heading-font">{activeCategory?.name || 'Select a Category'}</h3>
              <p className="text-[10px] uppercase font-bold tracking-widest text-brand-brown/40">{items.length} items found</p>
           </div>
            <button 
              onClick={handleAddItemClick}
              className="flex items-center gap-2 bg-brand-brown text-beige-50 px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-brand-brown/90 transition shadow-lg"
            >
              <Plus className="w-4 h-4" /> Add New Item
            </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div 
                key={item._id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white border border-beige-200 group flex overflow-hidden hover:border-brand-orange/30 transition-colors"
              >
                <div className="w-24 h-24 bg-beige-100 flex-shrink-0 relative">
                   {item.imageUrl ? <img src={item.imageUrl} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-beige-300"><ImageIcon className="w-8 h-8" /></div>}
                   {!item.isAvailable && <div className="absolute inset-0 bg-brand-brown/60 backdrop-blur-[1px] flex items-center justify-center font-bold text-[8px] text-white uppercase tracking-widest">Hidden</div>}
                </div>
                <div className="p-4 flex-grow flex flex-col justify-between">
                   <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-brand-brown">{item.name}</h4>
                        <p className="text-[10px] font-medium text-brand-brown/50">₹{item.price}</p>
                      </div>
                       <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => handleEditClick(item)} className="p-1 hover:text-brand-orange"><Edit className="w-3.5 h-3.5" /></button>
                          <button onClick={() => handleDeleteItem(item._id)} className="p-1 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                       </div>
                   </div>
                   <div className="flex items-center gap-2 mt-2">
                      <span className={`w-2 h-2 rounded-full ${item.dietType === 'veg' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                      <span className="text-[8px] font-bold uppercase tracking-widest text-brand-brown/40">{item.dietType}</span>
                   </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {items.length === 0 && (
            <div className="col-span-full border-2 border-dashed border-beige-200 py-12 flex flex-col items-center justify-center text-brand-brown/30 italic">
               <List className="w-8 h-8 mb-2 opacity-20" />
               <p className="text-sm">No items curated in this section yet.</p>
            </div>
          )}
        </div>
      </div>
      </div>

      {/* Item Modal */}
      <AnimatePresence>
        {showItemModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-brown/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-lg shadow-2xl border border-beige-200"
            >
              <form onSubmit={handleSaveItem} className="p-8">
                <h3 className="text-2xl heading-font mb-6 border-b border-beige-100 pb-4">
                  {editingItem ? 'Edit Item' : 'Add New Item'}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/40 block mb-2">Item Name</label>
                    <input 
                      type="text" 
                      required
                      value={itemForm.name}
                      onChange={e => setItemForm({...itemForm, name: e.target.value})}
                      className="w-full bg-beige-50 border border-beige-200 p-3 text-xs font-bold outline-none focus:border-brand-orange"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/40 block mb-2">Price (₹)</label>
                      <input 
                        type="number" 
                        required
                        value={itemForm.price}
                        onChange={e => setItemForm({...itemForm, price: e.target.value})}
                        className="w-full bg-beige-50 border border-beige-200 p-3 text-xs font-bold outline-none focus:border-brand-orange"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/40 block mb-2">Diet Type</label>
                      <select 
                        value={itemForm.dietType}
                        onChange={e => setItemForm({...itemForm, dietType: e.target.value})}
                        className="w-full bg-beige-50 border border-beige-200 p-3 text-xs font-bold outline-none focus:border-brand-orange uppercase tracking-wider"
                      >
                        <option value="veg">Vegetarian</option>
                        <option value="non-veg">Non-Vegetarian</option>
                        <option value="vegan">Vegan</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/40 block mb-2">Description</label>
                    <textarea 
                      value={itemForm.description}
                      onChange={e => setItemForm({...itemForm, description: e.target.value})}
                      rows="3"
                      className="w-full bg-beige-50 border border-beige-200 p-3 text-xs font-medium outline-none focus:border-brand-orange resize-none"
                    ></textarea>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/40 block mb-2">Item Image</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={e => setItemForm({...itemForm, image: e.target.files[0]})}
                      className="w-full text-[10px] file:mr-4 file:py-2 file:px-4 file:border-0 file:text-[10px] file:font-bold file:uppercase file:tracking-widest file:bg-brand-orange/10 file:text-brand-orange hover:file:bg-brand-orange hover:file:text-white transition cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex gap-4 mt-8 pt-6 border-t border-beige-100">
                  <button 
                    type="submit" 
                    disabled={savingItem}
                    className="flex-1 bg-brand-orange text-white py-3 text-[10px] font-bold uppercase tracking-widest shadow-lg hover:bg-brand-orange-hover transition disabled:opacity-50"
                  >
                    {savingItem ? 'Saving...' : 'Save Item'}
                  </button>
                  <button 
                    type="button" 
                    onClick={() => setShowItemModal(false)}
                    className="flex-1 border border-beige-200 text-brand-brown/50 py-3 text-[10px] font-bold uppercase tracking-widest"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
