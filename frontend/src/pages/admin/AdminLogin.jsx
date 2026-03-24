import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext';
import { motion } from 'framer-motion';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { loginRestaurant } = useContext(AuthContext); // Can be reused to set the global user
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const res = await axios.post('/api/auth/admin/login', { email, password });
      loginRestaurant(res.data.user); // user: { email, role: 'superadmin' }
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Admin authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-brown text-beige-50 flex flex-col items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-white text-brand-brown p-10 max-w-md w-full border border-beige-200 shadow-2xl relative overflow-hidden rounded-sm">
        <div className="absolute top-0 left-0 w-full h-1 bg-red-700"></div>
        <h1 className="text-3xl heading-font mb-2">Platform Admin</h1>
        <p className="text-[10px] text-brand-brown/60 uppercase tracking-widest mb-8">Authorized Personnel Only</p>
        
        {error && <div className="bg-red-50 border border-red-100 text-red-700 p-4 text-sm font-medium mb-6 rounded-sm">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold tracking-widest uppercase text-brand-brown/50 mb-2">Admin Email</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full bg-beige-50/50 border border-beige-200 px-4 py-4 focus:outline-none focus:border-red-700 transition shadow-inner rounded-sm"
              placeholder="admin@platform.com"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold tracking-widest uppercase text-brand-brown/50 mb-2">Master Password</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full bg-beige-50/50 border border-beige-200 px-4 py-4 focus:outline-none focus:border-red-700 transition shadow-inner rounded-sm"
            />
          </div>
          <button disabled={loading} type="submit" className="w-full bg-red-700 hover:bg-red-800 text-white font-bold tracking-widest uppercase text-xs py-5 transition shadow-md rounded-sm">
            {loading ? "Authenticating..." : "Login to Core"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
