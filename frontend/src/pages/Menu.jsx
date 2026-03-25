import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, useParams } from 'react-router-dom';
import axios from 'axios';
import { ShoppingCart, Plus, Minus, ArrowLeft, Percent, CheckCircle, MapPin, Phone, Search, Flame, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import LoginModal from '../components/LoginModal';
import Navbar from '../components/Navbar';

export default function Menu() {
  const [menu, setMenu] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cart, setCart] = useState([]);
  const [session, setSession] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [orderType, setOrderType] = useState('Dine-In'); // 'Pickup' or 'Dine-In'
  const [pickupTime, setPickupTime] = useState('ASAP');
  const [tableNo, setTableNo] = useState('');
  
  // Custom Coupon State
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [activeCoupon, setActiveCoupon] = useState(null);
  
  // Search and Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [dietaryFilter, setDietaryFilter] = useState('All'); // 'All', 'veg', 'non-veg', 'vegan'
  const [categories, setCategories] = useState(['All']);

  const timeOptions = ['ASAP', '18:00', '18:30', '19:00', '19:30', '20:00'];
  
  // Available Coupons Dictionary (Using realistic Indian formats)
  const validPromos = { 
    'HELLO25': { title: 'Welcome Offer', desc: 'Get 25% OFF your first order!', type: 'percent', val: 25 }, 
    'FLAT150': { title: 'Flat Savings', desc: 'Flat ₹150 OFF instantly.', type: 'flat', val: 150 } 
  };

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { id: restaurantId } = useParams();

  useEffect(() => {
    // Auto-fill table from QR code if present
    const tableFromUrl = searchParams.get('table');
    if (tableFromUrl) {
      setTableNo(tableFromUrl);
      setOrderType('Dine-In');
    }
    const storedSession = sessionStorage.getItem('customerSession') || localStorage.getItem('customerSession');
    if (storedSession) {
      try {
        setSession(JSON.parse(storedSession));
      } catch (e) {
        sessionStorage.removeItem('customerSession');
        localStorage.removeItem('customerSession');
      }
    }

    const fetchMenuData = async () => {
      try {
        setLoading(true);
        setError(null);
        // Use 'default' as slug if restaurantId is missing - backend will resolve via subdomain
        const targetId = restaurantId || 'the-burger-joint-6d77e343';
        const res = await axios.get(`/api/public/menu/${targetId}`);
        setRestaurant(res.data.restaurant);
        const menuData = res.data.menu;
        setMenu(menuData.flatMap(c => c.items.map(i => ({...i, category: c.name}))));
        setCategories(['All', ...menuData.map(c => c.name)]);
      } catch (err) {
        console.error('Failed to fetch menu', err);
        if (err.response?.status === 404 || err.response?.status === 400) {
           setError("Restaurant not found. If you're on the main platform, please browse from a restaurant's unique URL.");
        } else {
           setError("Failed to load menu. Please try again later.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMenuData();
  }, [restaurantId]);

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i._id === item._id);
      if (existing) {
        return prev.map(i => i._id === item._id ? { ...i, qty: i.qty + 1 } : i);
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => {
      if (i._id === id) {
        const newQty = i.qty + delta;
        return newQty > 0 ? { ...i, qty: newQty } : i;
      }
      return i;
    }).filter(i => i.qty > 0));
  };

  const calculateAmounts = () => {
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.qty), 0);
    let discountAmount = 0;

    if (activeCoupon) {
       if (activeCoupon.discountType === 'percent') {
         discountAmount = Math.round(subtotal * (activeCoupon.discountValue / 100));
       } else if (activeCoupon.discountType === 'flat') {
         discountAmount = activeCoupon.discountValue;
       }
    }
    
    // Safety check so total isn't negative
    discountAmount = Math.min(discountAmount, subtotal);
    const finalTotal = subtotal - discountAmount;

    return { subtotal, discountAmount, finalTotal };
  };

  const handleApplyPromo = async (code) => {
    try {
      const res = await axios.get(`/api/coupons/validate/${code}?restaurantId=${restaurantId}`);
      setActiveCoupon(res.data);
      setPromoCodeInput('');
    } catch (err) {
      alert(err.response?.data?.message || "Invalid promotion code");
      setActiveCoupon(null);
    }
  };

  const placeOrder = async () => {
    if (!session) {
      setIsLoginModalOpen(true);
      return;
    }
    if (orderType === 'Dine-In' && !tableNo) {
       alert("Please enter a table number for Dine-In orders.");
       return;
    }

    try {
      // Always use the real ObjectId from the loaded restaurant state
      const resolvedRestaurantId = restaurant?._id?.toString();
      if (!resolvedRestaurantId) {
        alert("Restaurant information not loaded. Please refresh the page.");
        return;
      }

      const orderData = {
        restaurantId: resolvedRestaurantId,
        customerId: session.user?.id || session.id,
        sessionId: session.sessionId || session.token,
        customerName: session.user?.name || session.name,
        customerPhone: session.user?.phone || session.phone,
        customerEmail: session.user?.email || session.email || '',
        items: cart.map(i => ({ 
          menuItemId: i._id,
          name: i.name, 
          quantity: i.qty,
          unitPrice: i.price
        })),
        tableNumber: orderType === 'Dine-In' ? parseInt(tableNo) : null,
        orderType,
        specialInstructions: ''
      };

      // Use the no-payment endpoint — bypasses Stripe entirely
      const res = await axios.post('/api/public/place-order', orderData);
      
      if (res.data.success) {
        setCart([]);
        setActiveCoupon(null);
        setIsCartOpen(false);
        navigate('/tracking', { state: { order: res.data.order } });
      }
    } catch (err) {
      console.error(err);
      alert('Failed to place order: ' + (err.response?.data?.message || err.message));
    }
  };

  const { subtotal, discountAmount, finalTotal } = calculateAmounts();

  // Filtered Menu Logic
  const filteredMenu = menu.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         item.desc.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesDietary = dietaryFilter === 'All' || item.dietType === dietaryFilter;
    
    return matchesSearch && matchesCategory && matchesDietary;
  });

  return (
    <div className="min-h-screen bg-beige-50 pb-32 font-sans text-brand-brown">
      {/* Brand Header — Subdomain Focused */}
      <nav className="border-b border-beige-200/50 bg-white sticky top-0 z-40 px-6 py-4 flex justify-between items-center shadow-sm">
          <div className="flex items-center gap-3">
             {restaurant?.logo && <img src={restaurant.logo} alt="" className="w-8 h-8 rounded-full border border-beige-100" />}
             <span className="text-xl heading-font uppercase tracking-tighter">{restaurant?.name || 'Loading...'}</span>
          </div>
          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 rounded-sm hover:bg-beige-100 transition"
          >
            <ShoppingCart className="w-6 h-6 text-brand-brown" />
            {cart.reduce((a, b) => a + b.qty, 0) > 0 && (
              <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-sm font-bold shadow-sm">
                {cart.reduce((a, b) => a + b.qty, 0)}
              </span>
            )}
          </button>
      </nav>

      <div className="max-w-5xl mx-auto px-6 pt-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-brand-brown/40 italic">
            <div className="w-12 h-12 border-4 border-brand-orange/20 border-t-brand-orange rounded-full animate-spin mb-4"></div>
            <p>Curating your experience...</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
             <div className="bg-white border border-beige-200 p-12 shadow-sm max-w-md">
                <h2 className="text-3xl heading-font mb-4">A Slight Delay</h2>
                <p className="text-brand-brown/60 mb-8">{error}</p>
                <button onClick={() => navigate('/')} className="bg-brand-brown text-white px-8 py-3 text-[10px] font-bold uppercase tracking-widest">Return Home</button>
             </div>
          </div>
        ) : (
          <>
            {/* Minimal Restaurant Header */}
            {restaurant && (
               <motion.div 
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 className="mb-8 p-4 bg-brand-brown text-white rounded-sm text-center"
               >
                 <p className="text-[10px] font-bold uppercase tracking-[0.3em] opacity-60">Chef's Table</p>
                 <p className="text-xs mt-1 italic opacity-80">"{restaurant.description}"</p>
               </motion.div>
            )}
        <h2 className="text-sm font-bold tracking-widest uppercase mb-6 text-brand-brown/60 border-b border-brand-orange/20 pb-4 inline-block">A seasonal selection of current delights</h2>
        
        {/* Search and Filters */}
        <div className="mb-12 space-y-6">
          <div className="flex flex-col md:flex-row gap-4">
             <div className="relative flex-grow">
                <input 
                  type="text"
                  placeholder="Search for dishes..."
                  className="w-full bg-white border border-beige-200 p-4 pl-12 rounded-sm focus:border-brand-orange outline-none shadow-sm text-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-brown/30" />
             </div>
             <div className="flex gap-2 bg-white p-1 border border-beige-200 rounded-sm shadow-sm overflow-x-auto no-scrollbar">
                {['All', 'veg', 'non-veg'].map(type => (
                  <button
                    key={type}
                    onClick={() => setDietaryFilter(type)}
                    className={`px-6 py-2 text-[10px] font-bold uppercase tracking-widest rounded-sm transition ${dietaryFilter === type ? 'bg-brand-brown text-white' : 'text-brand-brown/40 hover:bg-beige-50'}`}
                  >
                    {type === 'veg' ? 'Veg' : type === 'non-veg' ? 'Non-Veg' : 'All'}
                  </button>
                ))}
             </div>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap px-6 py-2.5 rounded-full text-xs font-bold border transition ${selectedCategory === cat ? 'bg-brand-orange text-white border-brand-orange shadow-md' : 'bg-white text-brand-brown border-beige-200 hover:border-brand-orange/50'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {filteredMenu.length === 0 ? (
          <div className="py-20 text-center bg-white border border-dashed border-beige-200 rounded-sm">
             <p className="text-brand-brown/40 italic">No items match your preferences. Try broading your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-16">
            {filteredMenu.map((item) => {
            const inCart = cart.find(i => i._id === item._id);
            return (
              <div key={item._id} className="group border border-beige-200 bg-white shadow-sm flex flex-col pt-16 relative hover:shadow-md transition-shadow">
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-32 h-32 rounded-full overflow-hidden shadow-lg border-4 border-white z-10 group-hover:scale-105 transition-transform duration-500 bg-beige-100">
                   <img src={item.imageUrl || item.img || 'https://via.placeholder.com/150'} alt={item.name} className="w-full h-full object-cover" />
                </div>

                {/* Badges */}
                <div className="absolute top-4 right-4 flex flex-col gap-2 items-end z-20">
                   {item.isBestSeller && (
                     <span className="bg-brand-orange text-white text-[8px] font-bold uppercase tracking-tighter px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                       <Star className="w-2 h-2 fill-current" /> Best Seller
                     </span>
                   )}
                   {item.isChefSpecial && (
                     <span className="bg-brand-brown text-white text-[8px] font-bold uppercase tracking-tighter px-2 py-1 rounded-full flex items-center gap-1 shadow-sm">
                       <Flame className="w-2 h-2 fill-current" /> Chef's Special
                     </span>
                   )}
                </div>
                
                <div className="px-8 pb-8 pt-8 text-center flex-grow flex flex-col justify-between">
                  <div>
                     <div className="flex justify-center items-center gap-2 mb-2">
                        <div className={`w-3 h-3 border ${item.dietType === 'non-veg' ? 'border-red-600' : 'border-green-600'} flex items-center justify-center`}>
                           <div className={`w-1.5 h-1.5 rounded-full ${item.dietType === 'non-veg' ? 'bg-red-600' : 'bg-green-600'}`} />
                        </div>
                        <h3 className="text-xl font-bold heading-font">{item.name}</h3>
                     </div>
                     <p className="text-brand-brown/70 text-sm leading-relaxed mb-6 italic">"{item.description || item.desc}"</p>
                  </div>
                  
                  <div className="flex flex-col items-center gap-4">
                     <span className="font-medium text-xl">₹{item.price}</span>
                     
                     {inCart ? (
                       <div className="flex items-center justify-between bg-beige-100 border border-beige-200 rounded-sm p-1.5 w-32 shadow-inner">
                         <button onClick={() => updateQty(item._id, -1)} className="p-1 hover:bg-white rounded-sm"><Minus className="w-4 h-4" /></button>
                         <span className="font-bold">{inCart.qty}</span>
                         <button onClick={() => updateQty(item._id, 1)} className="p-1 hover:bg-white rounded-sm text-brand-orange"><Plus className="w-4 h-4" /></button>
                       </div>
                     ) : (
                       <button 
                         onClick={() => addToCart(item)}
                         className="px-8 py-2.5 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs tracking-wider uppercase rounded-sm transition-colors shadow-sm"
                       >
                         Add to Order
                       </button>
                     )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        )}
      </>
    )}
  </div>

      <AnimatePresence>
        {isCartOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="fixed inset-0 bg-brand-brown/40 z-50 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
              transition={{ ease: "easeInOut", duration: 0.3 }}
              className="fixed top-0 right-0 w-[90vw] md:w-[500px] h-screen bg-beige-50 z-50 flex flex-col shadow-2xl border-l border-beige-200"
            >
              <div className="p-8 border-b border-beige-200 flex justify-between items-center bg-white">
                <h2 className="text-3xl heading-font">Your Checkout</h2>
                <button onClick={() => setIsCartOpen(false)} className="text-xs tracking-widest uppercase font-bold text-brand-brown/60 hover:text-brand-brown transition-colors">Close</button>
              </div>
              
              <div className="flex-grow overflow-y-auto p-8 space-y-10">
                {cart.length === 0 ? (
                  <p className="text-brand-brown/50 text-center mt-10 text-lg font-medium italic">Your curation is currently empty.</p>
                ) : (
                  <>
                    <section>
                       <h3 className="text-xs tracking-widest uppercase font-bold text-brand-brown/50 mb-4 border-b border-beige-200 pb-2">Order Options</h3>
                       <div className="flex bg-beige-100 p-1 mb-6 rounded-sm border border-beige-200">
                         <button onClick={() => setOrderType('Dine-In')} className={`flex-1 py-3 text-sm font-bold tracking-widest uppercase rounded-sm transition ${orderType === 'Dine-In' ? 'bg-white shadow-sm border border-beige-200 text-brand-brown' : 'text-brand-brown/50 hover:text-brand-brown'}`}>Dine-In</button>
                         <button onClick={() => setOrderType('Pickup')} className={`flex-1 py-3 text-sm font-bold tracking-widest uppercase rounded-sm transition ${orderType === 'Pickup' ? 'bg-white shadow-sm border border-beige-200 text-brand-brown' : 'text-brand-brown/50 hover:text-brand-brown'}`}>Pickup</button>
                       </div>

                       {orderType === 'Pickup' ? (
                         <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                           {timeOptions.map(time => (
                             <button 
                               key={time} 
                               onClick={() => setPickupTime(time)}
                               className={`py-3 px-2 border rounded-sm text-sm font-medium transition ${pickupTime === time ? 'bg-brand-orange text-white border-brand-orange shadow-md' : 'bg-white border-beige-200 hover:border-brand-orange/50 text-brand-brown'}`}
                             >
                               {time}
                             </button>
                           ))}
                         </div>
                       ) : (
                         <div className="space-y-2">
                            <label className="text-[10px] tracking-widest uppercase font-bold text-brand-brown/60">Table Number</label>
                            <input 
                              type="number" 
                              value={tableNo}
                              onChange={e => setTableNo(e.target.value)}
                              placeholder="e.g. 12" 
                              className="w-full bg-white border border-beige-200 p-4 font-bold outline-none focus:border-brand-orange shadow-sm text-center text-xl text-brand-brown" 
                            />
                         </div>
                       )}
                    </section>

                    <section>
                       <h3 className="text-xs tracking-widest uppercase font-bold text-brand-brown/50 mb-4 border-b border-beige-200 pb-2">Order Summary</h3>
                       <div className="space-y-4">
                          {cart.map(item => (
                            <div key={item._id} className="flex justify-between items-center bg-white p-4 border border-beige-200 shadow-sm rounded-sm">
                              <div>
                                <h4 className="font-bold">{item.name}</h4>
                                <p className="text-brand-brown/60 text-sm italic">₹{item.price} &times; {item.qty}</p>
                              </div>
                              <span className="font-bold">₹{item.price * item.qty}</span>
                            </div>
                          ))}
                       </div>
                    </section>

                    <section>
                       <h3 className="text-xs tracking-widest uppercase font-bold text-brand-brown/80 mb-4 flex items-center gap-2"><Percent className="w-4 h-4"/> Offers & Benefits</h3>
                       
                       {activeCoupon ? (
                          <div className="bg-[#BCE3C5] border border-[#1B4B27]/20 p-4 rounded-sm flex items-center justify-between shadow-sm">
                             <div className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-[#1B4B27]" />
                                <div>
                                  <p className="text-sm font-bold text-[#1B4B27] uppercase tracking-wider">{activeCoupon} Applied!</p>
                                  <p className="text-xs text-[#1B4B27]/80">You're saving ₹{discountAmount} on this order.</p>
                                </div>
                             </div>
                             <button onClick={() => setActiveCoupon(null)} className="text-xs font-bold text-[#1B4B27]/60 hover:text-[#1B4B27] underline">Remove</button>
                          </div>
                       ) : (
                          <div className="space-y-4">
                            <div className="flex gap-2">
                              <input type="text" value={promoCodeInput} onChange={(e) => setPromoCodeInput(e.target.value)} placeholder="Enter Promo Code" className="flex-1 border border-beige-200 bg-white p-3 text-sm font-mono outline-none focus:border-brand-orange shadow-sm" />
                              <button onClick={() => handleApplyPromo(promoCodeInput)} className="bg-brand-brown text-white font-bold text-xs uppercase tracking-widest px-6 shadow-sm">Apply</button>
                            </div>
                            
                            <div className="grid grid-cols-1 gap-3">
                              {Object.entries(validPromos).map(([code, details]) => (
                                <div key={code} className="border border-brand-orange/30 bg-white p-4 flex justify-between items-center rounded-sm hover:border-brand-orange transition-colors cursor-pointer" onClick={() => handleApplyPromo(code)}>
                                   <div>
                                      <p className="font-bold text-sm text-brand-brown mb-0.5">{details.title}</p>
                                      <p className="text-xs text-brand-brown/60 mb-2">{details.desc}</p>
                                      <span className="inline-block bg-brand-orange/10 text-brand-orange font-mono text-[10px] font-bold tracking-widest px-2 py-0.5 rounded-sm border border-brand-orange/20">{code}</span>
                                   </div>
                                   <button className="text-brand-orange font-bold text-xs uppercase tracking-widest border border-brand-orange px-4 py-2 hover:bg-brand-orange hover:text-white transition">Apply</button>
                                </div>
                              ))}
                            </div>
                          </div>
                       )}
                    </section>
                  </>
                )}
              </div>
              
              <div className="p-8 border-t border-beige-200 bg-white relative z-20 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.1)]">
                <div className="space-y-2 mb-6 text-sm text-brand-brown/60 tracking-wider">
                  <div className="flex justify-between"><span>Subtotal</span><span>₹{subtotal}</span></div>
                  {discountAmount > 0 && <div className="flex justify-between text-brand-orange font-bold"><span>Discount Savings</span><span>-₹{discountAmount}</span></div>}
                </div>
                <div className="flex justify-between items-end mb-8 pt-4 border-t border-beige-200">
                  <span className="text-brand-brown font-bold tracking-widest uppercase text-xs">Final Amount</span>
                  <span className="text-3xl font-bold heading-font text-brand-brown tracking-tight">₹{finalTotal}</span>
                </div>
                <button 
                  onClick={placeOrder}
                  disabled={cart.length === 0}
                  className="w-full bg-brand-orange hover:bg-brand-orange-hover disabled:bg-beige-200 disabled:text-brand-brown/40 text-white font-bold tracking-widest uppercase text-sm py-5 rounded-sm transition shadow-lg disabled:shadow-none"
                >
                  {session ? "Confirm & Place Order" : "Login to Checkout"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onSuccess={(ses) => {
          // ses is the full session object: { user: { id, name, phone, email, ... }, sessionId, ... }
          setSession(ses);
          setIsLoginModalOpen(false);
        }} 
      />
    </div>
  );
}
