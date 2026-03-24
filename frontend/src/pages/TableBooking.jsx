import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Calendar, ArrowLeft, CheckCircle } from 'lucide-react';
import axios from 'axios';
import { motion } from 'framer-motion';
import LoginModal from '../components/LoginModal';
import Navbar from '../components/Navbar';

export default function TableBooking() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [guests, setGuests] = useState(2);
  const [date, setDate] = useState('2026-11-15');
  const [time, setTime] = useState('19:00');
  const [seating, setSeating] = useState('Main Dining Room');
  const [occasion, setOccasion] = useState('None');
  const [notes, setNotes] = useState('');
  const [success, setSuccess] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const times = ['18:00', '18:30', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];
  const seatings = [
    { id: 'Window Seating', desc: 'Garden views' },
    { id: 'Chef\'s Counter', desc: 'Watch the kitchen' },
    { id: 'Main Dining Room', desc: 'The heart of us' }
  ];

  useEffect(() => {
    const storedSession = localStorage.getItem('session');
    if (storedSession) setSession(JSON.parse(storedSession));
  }, []);

  const handleBooking = async () => {
    if (!session) {
      setIsLoginModalOpen(true);
      return;
    }
    
    try {
      await axios.post('/api/bookings', {
        name: session.name,
        phone: session.phone,
        table_id: Math.floor(Math.random() * 20) + 1, // Random table assignment
        time: `${date} ${time}`
      });
      setSuccess(true);
      setTimeout(() => navigate('/'), 3000);
    } catch (err) {
      console.error(err);
      alert('Booking failed');
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-beige-50 flex items-center justify-center p-6 text-brand-brown">
         <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center max-w-md bg-white p-12 shadow-sm border border-beige-200 rounded-sm">
           <CheckCircle className="w-16 h-16 text-brand-orange mx-auto mb-6" />
           <h2 className="text-3xl heading-font mb-2">Reservation Confirmed</h2>
           <p className="text-brand-brown/70 mb-8 font-medium italic">We look forward to hosting you on {date} at {time}.</p>
           <button onClick={() => navigate('/')} className="bg-brand-orange text-white uppercase tracking-widest text-xs font-bold px-8 py-4 w-full">Return Home</button>
         </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-beige-50 font-sans text-brand-brown">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col lg:flex-row gap-16">
          
          {/* Left Column: Image & Policy */}
          <div className="lg:w-1/3 space-y-8">
            <div className="relative rounded-sm overflow-hidden h-96 lg:h-[30rem] shadow-sm">
              <img src="https://images.unsplash.com/photo-1544148103-0773bf10d330?w=800&auto=format&fit=crop&q=80" alt="Intimate Dining" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
              <div className="absolute inset-x-0 bottom-0 p-8 bg-brand-orange/90 backdrop-blur-sm text-white">
                 <h3 className="heading-font text-2xl mb-2">An Intimate Evening</h3>
                 <p className="text-sm text-white/90 leading-relaxed">Experience seasonal tasting menus curated perfectly for your party.</p>
              </div>
            </div>

            <div className="bg-beige-100 p-8 border border-beige-200">
              <h4 className="heading-font text-brand-orange text-lg mb-4">Table Policy</h4>
              <p className="text-sm text-brand-brown/70 leading-relaxed mb-6">We hold tables for 15 minutes. For parties larger than 8, please contact our private events team directly. Smart casual attire is appreciated.</p>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#1B4B27]">
                <CheckCircle className="w-4 h-4" /> No booking fee required
              </div>
            </div>
          </div>

          {/* Right Column: Reservation Form */}
          <div className="lg:w-2/3 max-w-2xl">
            <h1 className="text-4xl heading-font mb-2">Secure Your Table</h1>
            <p className="text-brand-brown/70 mb-12">Follow the steps below to craft your dining experience.</p>

            <div className="space-y-12">
              {/* Step 1 */}
              <section>
                <div className="flex items-center gap-4 mb-6">
                  <span className="w-8 h-8 rounded-full bg-brand-orange/20 text-brand-orange flex items-center justify-center font-bold text-sm">1</span>
                  <h2 className="text-2xl heading-font">Select Party & Date</h2>
                </div>
                <div className="flex flex-col sm:flex-row gap-6">
                   <div className="bg-beige-100 p-6 flex-1 border border-beige-200 flex flex-col items-center">
                     <span className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-3 block w-full text-center">Party Size</span>
                     <div className="flex items-center gap-6 bg-white px-4 py-2 shadow-sm border border-beige-200">
                       <button onClick={() => setGuests(Math.max(1, guests - 1))} className="p-1 hover:bg-beige-100"><Minus className="w-4 h-4 text-brand-brown/50" /></button>
                       <span className="font-medium text-lg min-w-[3rem] text-center">{guests} Guests</span>
                       <button onClick={() => setGuests(Math.min(8, guests + 1))} className="p-1 hover:bg-beige-100"><Plus className="w-4 h-4 text-brand-brown/50" /></button>
                     </div>
                   </div>
                   <div className="bg-beige-100 p-6 flex-1 border border-beige-200 flex flex-col">
                     <span className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-3 block text-center">Date</span>
                     <input type="date" value={date} onChange={e => setDate(e.target.value)} className="bg-white border border-beige-200 p-2 text-center font-medium shadow-sm outline-none focus:border-brand-orange" />
                   </div>
                </div>
              </section>

              {/* Step 2 */}
              <section>
                <div className="flex items-center gap-4 mb-6">
                  <span className="w-8 h-8 rounded-full bg-brand-orange/20 text-brand-orange flex items-center justify-center font-bold text-sm">2</span>
                  <h2 className="text-2xl heading-font">Preferred Time</h2>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {times.map(t => (
                    <button 
                      key={t}
                      onClick={() => setTime(t)}
                      className={`py-3 border text-sm font-medium transition ${time === t ? 'bg-brand-orange text-white border-brand-orange shadow-md' : 'bg-white border-beige-200 hover:border-brand-orange/40 text-brand-brown/80'}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </section>

              {/* Step 3 */}
              <section>
                <div className="flex items-center gap-4 mb-6">
                  <span className="w-8 h-8 rounded-full bg-brand-orange/20 text-brand-orange flex items-center justify-center font-bold text-sm">3</span>
                  <h2 className="text-2xl heading-font">Personalize</h2>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                  {seatings.map(s => (
                    <div 
                      key={s.id} 
                      onClick={() => setSeating(s.id)}
                      className={`p-4 border cursor-pointer transition flex flex-col justify-center min-h-[5rem] ${seating === s.id ? 'bg-beige-50 border-brand-orange shadow-sm ring-1 ring-brand-orange' : 'bg-white border-beige-200 hover:border-brand-orange/40'}`}
                    >
                      <span className="font-bold text-sm block mb-1">{s.id}</span>
                      <span className="text-xs text-brand-brown/50 leading-tight">{s.desc}</span>
                    </div>
                  ))}
                </div>

                <div className="mb-6">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-3 block">Special Occasion</span>
                  <div className="flex flex-wrap gap-2">
                    {['None', 'Birthday', 'Anniversary', 'Proposal'].map(occ => (
                      <button 
                        key={occ}
                        onClick={() => setOccasion(occ)}
                        className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-widest transition ${occasion === occ ? 'bg-[#BCE3C5] text-[#1B4B27]' : 'bg-beige-200/50 text-brand-brown/50 hover:bg-beige-200'}`}
                      >
                        {occ}
                      </button>
                    ))}
                  </div>
                </div>

                <textarea 
                  placeholder="Any additional notes or dietary requirements?"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full bg-beige-100/50 border border-beige-200 p-4 min-h-[100px] text-sm focus:outline-none focus:border-brand-orange"
                ></textarea>
              </section>

              {/* Step 4 */}
              <div className="bg-beige-100 p-8 border border-beige-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-beige-200/50 rounded-bl-full"></div>
                
                <div className="flex items-center gap-4 mb-8">
                  <span className="w-8 h-8 rounded-full bg-brand-orange/20 text-brand-orange flex items-center justify-center font-bold text-sm relative z-10">4</span>
                  <h2 className="text-2xl heading-font relative z-10">Confirmation Summary</h2>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10 relative z-10">
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-brand-brown/50 block mb-1">Guests</span>
                    <span className="font-medium">{guests} People</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-brand-brown/50 block mb-1">Date</span>
                    <span className="font-medium">{date}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-brand-brown/50 block mb-1">Time</span>
                    <span className="font-medium">{time}</span>
                  </div>
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-widest text-brand-brown/50 block mb-1">Table</span>
                    <span className="font-medium">{seating.split(' ')[0]}</span>
                  </div>
                </div>

                <button onClick={handleBooking} className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm tracking-widest uppercase py-5 shadow-lg relative z-10 transition">
                  {session ? "Confirm Booking" : "Login to Confirm"}
                </button>
                <p className="text-center text-[10px] text-brand-brown/40 mt-3 relative z-10">By confirming, you agree to our Terms of Service.</p>
              </div>

            </div>
          </div>
        </div>
      </main>

      {/* Embedded Verification Popup */}
      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
        onSuccess={(ses) => { setSession(ses); setIsLoginModalOpen(false); }} 
      />
    </div>
  );
}
