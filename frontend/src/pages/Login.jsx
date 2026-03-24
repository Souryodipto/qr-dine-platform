import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, User, Phone } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Login() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    // Basic verification of Indian 10-digit number format
    if (phone.length < 10) {
       setError('Please enter a valid 10-digit mobile number.');
       setIsLoading(false);
       return;
    }

    try {
      const res = await axios.post('/api/session/create', { name, phone });
      localStorage.setItem('session', JSON.stringify(res.data));
      navigate(-1);
    } catch (err) {
      const serverMsg = err.response?.data?.message;
      // Provide clearer instruction if the backend isn't responding
      setError(serverMsg || 'Failed to connect. Please ensure your backend server (npm run dev in /backend) is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-beige-50 text-brand-brown font-sans flex flex-col pt-12">
      <div className="max-w-md w-full mx-auto px-6 flex-grow flex flex-col justify-center pb-32">
        <button onClick={() => navigate(-1)} className="self-start text-xs font-bold tracking-widest uppercase text-brand-brown/50 hover:text-brand-orange transition flex items-center gap-2 mb-12">
           <ArrowLeft className="w-4 h-4" /> Go Back
        </button>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-beige-200 p-8 md:p-10 shadow-sm relative overflow-hidden rounded-sm">
           <div className="absolute top-0 left-0 w-full h-1 bg-brand-orange"></div>
           
           <h1 className="text-4xl heading-font mb-2">Identify Yourself</h1>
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

             <button disabled={isLoading} type="submit" className="w-full bg-brand-orange hover:bg-brand-orange-hover disabled:bg-beige-200 disabled:text-brand-brown/40 text-white font-bold tracking-widest uppercase text-xs py-5 transition shadow-md mt-4 rounded-sm">
               {isLoading ? "Authenticating..." : "Continue"}
             </button>
           </form>
           
           <p className="text-center text-[10px] text-brand-brown/40 mt-6 tracking-wide uppercase">
             Your details are securely stored.
           </p>
        </motion.div>
      </div>
    </div>
  );
}
