import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu as MenuIcon, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar({ cartCount, onCartClick }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const handleNav = (action) => {
    setIsMobileMenuOpen(false);
    action();
  };

  return (
    <>
      <nav className="border-b border-beige-200/50 bg-beige-50/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          {/* Mobile Menu Toggle (Left on mobile, hidden on desktop if preferred, but usually we put logo center or left. Let's put logo left, toggle right) */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
            <span className="text-xl md:text-2xl font-bold tracking-tight heading-font text-brand-brown">The Curated Table</span>
          </div>
          
          {/* Desktop Navigation Links */}
          <div className="hidden md:flex flex-1 justify-center gap-8 text-sm font-bold tracking-widest uppercase text-brand-brown/80">
            <button 
              onClick={() => navigate('/menu/the-burger-joint-6d77e343')} 
              className={`hover:text-brand-orange transition-colors border-b-2 pb-1 ${isActive('/menu/the-burger-joint-6d77e343') ? 'border-brand-orange text-brand-orange' : 'border-transparent hover:border-brand-orange/50'}`}
            >
              Our Menu
            </button>
            <button 
              onClick={() => navigate('/booking')} 
              className={`hover:text-brand-orange transition-colors border-b-2 pb-1 ${isActive('/booking') ? 'border-brand-orange text-brand-orange' : 'border-transparent hover:border-brand-orange/50'}`}
            >
              Reservations
            </button>
            <button 
              onClick={() => { navigate('/'); setTimeout(() => document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' }), 100); }} 
              className="hover:text-brand-orange transition-colors border-b-2 border-transparent hover:border-brand-orange/50 pb-1"
            >
              The Story
            </button>
            <button 
              onClick={() => { navigate('/'); setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 100); }} 
              className="hover:text-brand-orange transition-colors border-b-2 border-transparent hover:border-brand-orange/50 pb-1"
            >
              Contact
            </button>
          </div>

          {/* Action Button / Cart / Mobile Toggle */}
          <div className="flex items-center gap-4">
            {onCartClick ? (
              <button 
                onClick={onCartClick}
                className="relative p-2 rounded-sm hover:bg-beige-100 transition"
              >
                <ShoppingCart className="w-6 h-6 text-brand-brown" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-sm font-bold shadow-sm">
                    {cartCount}
                  </span>
                )}
              </button>
            ) : (
              <button 
                onClick={() => navigate('/menu/the-burger-joint-6d77e343')} 
                className="hidden md:block bg-brand-orange hover:bg-brand-orange-hover text-white px-6 py-2.5 rounded-sm font-bold text-xs tracking-widest transition-colors shadow-sm uppercase"
              >
                Order Pickup
              </button>
            )}

            {/* Mobile Nav Toggle */}
            <button 
              className="md:hidden p-2 text-brand-brown hover:bg-beige-100 rounded-sm transition-colors -mr-2"
              onClick={() => setIsMobileMenuOpen(true)}
            >
              <MenuIcon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsMobileMenuOpen(false)} className="fixed inset-0 bg-brand-brown/40 backdrop-blur-sm z-[60] md:hidden" />
            
            <motion.div 
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ ease: "easeInOut", duration: 0.3 }}
              className="fixed top-0 right-0 w-[85vw] max-w-[350px] h-screen bg-beige-50 z-[70] flex flex-col md:hidden shadow-2xl border-l border-beige-200"
            >
              <div className="px-8 py-6 flex justify-between items-center border-b border-beige-200 bg-white">
                 <span className="text-xl font-bold tracking-tight heading-font text-brand-brown">The Curated Table</span>
                 <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-brand-brown/60 hover:text-brand-orange transition-colors -mr-2">
                   <X className="w-6 h-6" />
                 </button>
              </div>
              
              <div className="flex flex-col items-start px-8 pt-10 flex-grow gap-8 text-sm font-bold tracking-widest uppercase text-brand-brown overflow-y-auto">
                <button onClick={() => handleNav(() => navigate('/menu/the-burger-joint-6d77e343'))} className={`hover:text-brand-orange transition-colors ${isActive('/menu/the-burger-joint-6d77e343') ? 'text-brand-orange border-b-2 border-brand-orange pb-1' : ''}`}>Our Menu</button>
                <button onClick={() => handleNav(() => navigate('/booking'))} className={`hover:text-brand-orange transition-colors ${isActive('/booking') ? 'text-brand-orange border-b-2 border-brand-orange pb-1' : ''}`}>Reservations</button>
                <button onClick={() => handleNav(() => { navigate('/'); setTimeout(() => document.getElementById('story')?.scrollIntoView({ behavior: 'smooth' }), 100); })} className="hover:text-brand-orange transition-colors">The Story</button>
                <button onClick={() => handleNav(() => { navigate('/'); setTimeout(() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' }), 100); })} className="hover:text-brand-orange transition-colors">Contact</button>
                
                {!onCartClick && (
                  <div className="mt-auto mb-8 w-full pt-8 border-t border-brand-brown/10">
                    <button onClick={() => handleNav(() => navigate('/menu/the-burger-joint-6d77e343'))} className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white px-8 py-5 rounded-sm font-bold text-xs tracking-widest shadow-md uppercase transition-colors">
                      Order Pickup
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
