import { useState } from 'react';
import axios from 'axios';
import { User, Phone, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

export default function LoginModal({ isOpen, onClose, onSuccess }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { loginCustomer } = useContext(AuthContext);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    if (phone.length < 10) {
       setError('Please enter a valid 10-digit mobile number.');
       setIsLoading(false);
       return;
    }

    try {
      const res = await axios.post('/api/session/create', { name, phone, email });
      loginCustomer(res.data);
      onSuccess(res.data);
      onClose();
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      setError(serverMsg || 'Failed to connect. Please ensure your backend server (npm run dev in /backend) is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-brand-brown/40 backdrop-blur-sm" />
          
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} className="bg-white border border-beige-200 p-8 md:p-10 shadow-2xl relative overflow-hidden rounded-sm w-full max-w-md z-10">
             <div className="absolute top-0 left-0 w-full h-1 bg-brand-orange"></div>
             <button onClick={onClose} className="absolute top-6 right-6 text-brand-brown/40 hover:text-brand-orange transition">
               <X className="w-6 h-6" />
             </button>
             
               <h1 className="text-4xl heading-font mb-2 pr-8">Identify Yourself</h1>
               <p className="text-sm text-brand-brown/60 mb-8 leading-relaxed">Please enter your details to proceed with your booking or order curation.</p>

               {error && (
                 <div className="bg-[#B96A22]/10 border border-[#B96A22]/30 text-[#B96A22] p-4 text-sm font-medium mb-6 rounded-sm">
                   {error}
                 </div>
               )}

               <form onSubmit={handleLogin} className="space-y-6">
                 <div>
                   <label className="block text-[10px] font-bold tracking-widest uppercase text-brand-brown/50 mb-2">Guest Name</label>
                   <div className="relative">
                     <User className="w-4 h-4 text-brand-brown/30 absolute left-4 top-1/2 -translate-y-1/2" />
                     <input 
                       type="text" 
                       required
                       value={name}
                       onChange={e => setName(e.target.value)}
                       className="w-full bg-beige-50/50 border border-beige-200 pl-12 pr-4 py-4 text-brand-brown focus:outline-none focus:border-brand-orange transition-colors font-medium shadow-inner rounded-sm"
                       placeholder="e.g. Aditi Sharma"
                     />
                   </div>
                 </div>

                 <div>
                   <label className="block text-[10px] font-bold tracking-widest uppercase text-brand-brown/50 mb-2">Mobile Number</label>
                   <div className="relative">
                     <Phone className="w-4 h-4 text-brand-brown/30 absolute left-4 top-1/2 -translate-y-1/2" />
                     <input 
                       type="number" 
                       required
                       value={phone}
                       onChange={e => setPhone(e.target.value)}
                       className="w-full bg-beige-50/50 border border-beige-200 pl-12 pr-4 py-4 text-brand-brown focus:outline-none focus:border-brand-orange transition-colors font-medium shadow-inner rounded-sm"
                       placeholder="10-digit number"
                     />
                   </div>
                 </div>

                  <div>
                    <label className="block text-[10px] font-bold tracking-widest uppercase text-brand-brown/50 mb-2">Email Address</label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-brand-brown/30 text-xs font-bold font-sans">@</div>
                      <input 
                        type="email" 
                        required
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="w-full bg-beige-50/50 border border-beige-200 pl-12 pr-4 py-4 text-brand-brown focus:outline-none focus:border-brand-orange transition-colors font-medium shadow-inner rounded-sm"
                        placeholder="e.g. aditi@example.com"
                      />
                    </div>
                  </div>

                  <button disabled={isLoading} type="submit" className="w-full bg-brand-orange hover:bg-brand-orange-hover disabled:bg-beige-200 disabled:text-brand-brown/40 text-white font-bold tracking-widest uppercase text-xs py-5 transition shadow-md mt-4 rounded-sm">
                   {isLoading ? "Authenticating..." : "Continue"}
                 </button>
               </form>
               
             <p className="text-center text-[10px] text-brand-brown/40 mt-6 tracking-wide uppercase">
                 Your details are securely stored.
               </p>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
