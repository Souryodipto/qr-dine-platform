import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { motion } from 'framer-motion';

export default function OwnerLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginRestaurant } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await axios.post('/api/auth/restaurant/login', { email, password });
      loginRestaurant(res.data.user);
      navigate('/owner/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-beige-50 flex flex-col items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white p-10 max-w-md w-full border border-beige-200 shadow-sm relative overflow-hidden rounded-sm">
        <div className="absolute top-0 left-0 w-full h-1 bg-brand-orange"></div>
        <h1 className="text-3xl heading-font mb-2 text-brand-brown">Partner Login</h1>
        <p className="text-sm text-brand-brown/60 mb-8">Access your restaurant dashboard.</p>
        
        {error && <div className="bg-[#B96A22]/10 border border-[#B96A22]/30 text-[#B96A22] p-4 text-sm font-medium mb-6 rounded-sm">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold tracking-widest uppercase text-brand-brown/50 mb-2">Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-beige-50/50 border border-beige-200 px-4 py-4 text-brand-brown focus:outline-none focus:border-brand-orange transition shadow-inner rounded-sm"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold tracking-widest uppercase text-brand-brown/50 mb-2">Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-beige-50/50 border border-beige-200 px-4 py-4 text-brand-brown focus:outline-none focus:border-brand-orange transition shadow-inner rounded-sm"
            />
          </div>
          <button disabled={loading} type="submit" className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-bold tracking-widest uppercase text-xs py-5 transition shadow-md rounded-sm">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
