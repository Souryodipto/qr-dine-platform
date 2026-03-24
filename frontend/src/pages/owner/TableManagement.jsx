import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, LayoutTemplate, QrCode, Trash2, Power, Download, CheckCircle2, XCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function TableManagement() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddingBulk, setIsAddingBulk] = useState(false);
  const [bulkCount, setBulkCount] = useState(5);

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/tables', { withCredentials: true });
      setTables(res.data);
    } catch (err) {
      console.error('Fetch tables failed', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleTable = async (table) => {
    try {
      await axios.patch(`/api/tables/${table._id}/toggle`, {}, { withCredentials: true });
      setTables(tables.map(t => t._id === table._id ? { ...t, isActive: !t.isActive } : t));
    } catch (err) {
      alert('Failed to toggle table');
    }
  };

  const handleBulkAdd = async () => {
    try {
      await axios.post('/api/tables/bulk', { count: bulkCount }, { withCredentials: true });
      fetchTables();
      setIsAddingBulk(false);
    } catch (err) {
      alert('Failed to add tables');
    }
  };

  const handleAddSingle = async () => {
    try {
      const nextNum = tables.length > 0 ? Math.max(...tables.map(t => t.tableNumber)) + 1 : 1;
      await axios.post('/api/tables', { tableNumber: nextNum, tableName: `Table ${nextNum}` }, { withCredentials: true });
      fetchTables();
    } catch (err) {
      alert('Failed to add table');
    }
  };

  const handleDeleteTable = async (id) => {
    if (!window.confirm('Are you sure you want to delete this table? The QR code will stop working.')) return;
    try {
      await axios.delete(`/api/tables/${id}`, { withCredentials: true });
      setTables(tables.filter(t => t._id !== id));
    } catch (err) {
      alert('Failed to delete table');
    }
  };

  const handleRegenerateAll = async () => {
    if (!window.confirm('WARNING: This will invalidate ALL existing QR codes. You will need to reprint them. Continue?')) return;
    try {
      await axios.patch('/api/tables/regenerate-all-qr', {}, { withCredentials: true });
      alert('All QR codes have been regenerated.');
      fetchTables();
    } catch (err) {
      alert('Failed to regenerate tokens');
    }
  };

  const handleDownloadQR = (table) => {
    // In a real app, this would point to a service that generates the QR image
    // For now, we'll alert the user.
    const url = `${window.location.origin}/menu/the-burger-joint-6d77e343?table=${table.tableNumber}`;
    alert(`QR Code Link: ${url}\n\nYou can use this link to generate a QR code at any online generator.`);
  };

  if (loading) return <div className="p-8 text-brand-brown/40">Loading your tables...</div>;

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-3xl heading-font mb-1">Your Tables</h2>
          <p className="text-sm text-brand-brown/60 italic font-medium">Manage your restaurant tables and QR codes here.</p>
        </div>
        <div className="flex gap-3">
           <button onClick={() => setIsAddingBulk(true)} className="bg-white border border-beige-300 text-brand-brown px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:border-brand-orange transition shadow-sm">
             Add Multiple Tables
           </button>
            <button onClick={handleAddSingle} className="bg-brand-brown text-beige-50 px-6 py-2.5 text-[10px] font-bold uppercase tracking-widest hover:bg-brand-brown/90 transition shadow-lg">
              <Plus className="w-4 h-4 inline-block mr-2" /> Single Table
            </button>
        </div>
      </div>

      <AnimatePresence>
        {isAddingBulk && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="bg-brand-orange text-white p-8 border border-brand-orange shadow-lg relative overflow-hidden">
             <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                <div className="flex-grow">
                   <h3 className="heading-font text-xl mb-1">Add Multiple Tables</h3>
                   <p className="text-xs opacity-90">How many new tables would you like to add?</p>
                </div>
                <div className="flex items-center gap-4">
                   <input 
                    type="number" 
                    value={bulkCount} 
                    onChange={e => setBulkCount(e.target.value)} 
                    className="w-24 bg-white/20 border border-white/40 p-3 text-center font-bold text-xl outline-none focus:bg-white/30 transition"
                   />
                   <button onClick={handleBulkAdd} className="bg-white text-brand-orange px-8 py-3 text-[10px] font-bold uppercase tracking-widest hover:bg-beige-50 transition shadow-lg">Generate Now</button>
                   <button onClick={() => setIsAddingBulk(false)} className="text-[10px] font-bold uppercase tracking-widest opacity-80 hover:opacity-100 italic">Dismiss</button>
                </div>
             </div>
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-bl-full"></div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
        {tables.map((table, i) => (
          <motion.div 
            key={table._id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className={`group bg-white border p-6 flex flex-col items-center justify-between text-center relative hover:shadow-md transition-all ${table.isActive ? 'border-beige-200' : 'bg-beige-50/50 border-beige-100 opacity-70 grayscale'}`}
          >
            <div className="mb-4">
               <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 mx-auto ${table.isActive ? 'bg-brand-orange/10 text-brand-orange' : 'bg-beige-200 text-beige-400'}`}>
                 <QrCode className="w-6 h-6" />
               </div>
               <h4 className="font-bold text-brand-brown">{table.tableName}</h4>
               <p className="text-[10px] font-bold text-brand-brown/40 uppercase tracking-widest">ID: #{table.tableNumber}</p>
            </div>

            <div className="flex gap-2 relative z-10">
               <button 
                onClick={() => handleToggleTable(table)} 
                title={table.isActive ? "Deactivate" : "Activate"}
                className={`p-2 rounded-sm transition ${table.isActive ? 'bg-green-50 text-green-600 hover:bg-green-100' : 'bg-red-50 text-red-600 hover:bg-red-100'}`}
               >
                 <Power className="w-4 h-4" />
               </button>
                <button 
                  onClick={() => handleDownloadQR(table)}
                  title="Download QR" 
                  className="p-2 bg-beige-100 text-brand-brown/60 hover:text-brand-orange hover:bg-beige-200 transition rounded-sm"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button 
                  onClick={() => handleDeleteTable(table._id)}
                  title="Delete Table" 
                  className="p-2 bg-beige-100 text-brand-brown/60 hover:text-red-500 hover:bg-beige-200 transition rounded-sm"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
            </div>
            
            {table.isActive ? (
               <div className="absolute top-2 right-2 text-green-500"><CheckCircle2 className="w-3 h-3" /></div>
            ) : (
               <div className="absolute top-2 right-2 text-red-400"><XCircle className="w-3 h-3" /></div>
            )}
          </motion.div>
        ))}
        
        <button onClick={handleAddSingle} className="border-2 border-dashed border-beige-200 p-8 flex flex-col items-center justify-center text-brand-brown/30 hover:border-brand-orange/30 hover:text-brand-orange transition group bg-beige-50/20">
           <Plus className="w-8 h-8 mb-2 opacity-20 group-hover:opacity-100 transition-opacity" />
           <span className="text-[10px] font-bold uppercase tracking-widest">Add Table</span>
        </button>
      </div>

      <div className="bg-beige-100 p-8 border border-beige-200 flex flex-col md:flex-row items-center gap-6">
         <div className="p-4 bg-white border border-beige-300 shadow-sm"><QrCode className="w-12 h-12 text-brand-brown" /></div>
         <div className="text-center md:text-left">
            <h4 className="heading-font text-lg mb-1">QR Code Management</h4>
            <p className="text-xs text-brand-brown/70 max-w-md">Each table has a unique QR code. Customers can scan these to see your menu and place orders.</p>
         </div>
          <button onClick={handleRegenerateAll} className="md:ml-auto px-8 py-3 border-2 border-brand-brown text-brand-brown font-bold text-[10px] uppercase tracking-widest hover:bg-brand-brown hover:text-white transition">Regenerate All Tokens</button>
      </div>
    </div>
  );
}
