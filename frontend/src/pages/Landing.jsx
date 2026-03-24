import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, MapPin, ArrowRight, Star } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-beige-50 text-brand-brown font-sans pb-24 overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <main className="max-w-7xl mx-auto px-6 pt-12 md:pt-20 pb-16">
        
        {/* Exclusive Offers Section */}
        <section className="mb-12 md:mb-20">
          <div className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 hide-scrollbar snap-x">
             {[
               { title: 'Welcome Gift', desc: 'Complimentary dessert with your first order', code: 'HELLO25', bg: 'bg-[#C6702A]' },
               { title: 'Weekend Special', desc: '20% off all main courses this Saturday', code: 'WKND20', bg: 'bg-[#3A2D23]' }
             ].map((offer, i) => (
                <div key={i} className={`min-w-[300px] md:min-w-[380px] ${offer.bg} rounded-sm p-8 text-white shadow-md snap-start shrink-0 relative overflow-hidden group border border-transparent hover:border-white/30 transition-all`}>
                   <h3 className="font-medium text-3xl mb-2 heading-font relative z-10">{offer.title}</h3>
                   <p className="text-white/80 text-sm mb-6 relative z-10 max-w-[250px] leading-relaxed">{offer.desc}</p>
                   <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2 rounded-sm border border-white/20 relative z-10">
                     <span className="text-[10px] uppercase tracking-widest font-bold text-white/50">Promo Code</span>
                     <span className="font-mono font-bold tracking-wider">{offer.code}</span>
                   </div>
                   <div className="absolute -right-12 -bottom-12 w-48 h-48 bg-white/5 rounded-full blur-2xl group-hover:bg-white/10 transition-colors"></div>
                </div>
             ))}
          </div>
        </section>

        <div className="flex flex-col lg:flex-row items-center justify-between gap-16">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:w-[45%] space-y-8 text-center lg:text-left z-10"
          >
            <div className="inline-block px-3 py-1 bg-brand-orange/10 text-brand-orange text-xs font-bold tracking-widest uppercase mb-2 border border-brand-orange/20">
              A New Standard in Takeaway
            </div>
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-medium leading-[1.1] heading-font text-brand-brown">
              Refining the Art <br />of Digital <br />Hospitality
            </h1>
            <p className="text-lg text-brand-brown/70 max-w-lg mx-auto lg:mx-0 leading-relaxed">
              Experience culinary excellence perfectly boxed for you. Skip the queue, schedule your collection time, and savor our crafted menu wherever you choose.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4 justify-center lg:justify-start">
              <button onClick={() => navigate('/menu')} className="px-8 py-4 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-sm tracking-wider uppercase transition-all shadow-md">
                Order for Pickup
              </button>
              <button onClick={() => navigate('/menu')} className="px-8 py-4 bg-transparent hover:bg-beige-100 text-brand-brown font-bold text-sm tracking-wider uppercase transition-all border border-beige-200">
                View Menu
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="lg:w-[55%] relative w-full h-[400px] md:h-[600px] mt-8 lg:mt-0"
          >
            {/* Elegant large image with drop shadow */}
            <div className="absolute inset-0 bg-beige-200 translate-x-4 translate-y-4 rounded-sm shadow-xl"></div>
            <img 
              src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=1200&auto=format&fit=crop&q=80" 
              alt="Fine Dining" 
              className="absolute inset-0 w-full h-full object-cover rounded-sm shadow-lg z-10"
            />
          </motion.div>
        </div>
      </main>

      {/* The Experience (Categories & Story) */}
      <section id="story" className="bg-beige-100/50 py-24 border-y border-beige-200/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-12 border-b-2 border-brand-orange/20 pb-4 inline-block">
             <h2 className="text-3xl md:text-4xl heading-font font-medium">The Experience</h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="col-span-1 md:col-span-2 relative h-64 md:h-80 rounded-sm overflow-hidden group cursor-pointer bg-brand-brown" onClick={() => navigate('/menu')}>
              <img src="https://images.unsplash.com/photo-1574936145840-28808d77a0b6?w=800&auto=format&fit=crop&q=80" className="w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-700" alt="Culinary Precision" />
              <div className="absolute inset-0 p-8 flex flex-col justify-end text-white bg-gradient-to-t from-black/80 via-black/20 to-transparent">
                <h3 className="text-2xl font-bold mb-2 heading-font">Today's Special 🔥</h3>
                <p className="text-white/80 max-w-md">Our renowned slow-roasted prime beef, prepared over 12 hours. Best reserved early.</p>
              </div>
            </div>

            <div className="bg-white p-8 rounded-sm shadow-sm border border-beige-200 flex flex-col justify-between">
               <div className="bg-brand-orange/10 w-12 h-12 flex items-center justify-center rounded-sm mb-6">
                  <Clock className="w-6 h-6 text-brand-orange" />
               </div>
               <div>
                  <h3 className="text-xl font-bold mb-3 heading-font">Precision Pickup</h3>
                  <p className="text-brand-brown/70 text-sm leading-relaxed">Select a precise 15-minute window for your order collection. We guarantee your meal is perfectly timed for your arrival, remaining flawlessly hot.</p>
               </div>
            </div>

            <div className="bg-[#BCE3C5] p-8 rounded-sm shadow-sm flex flex-col justify-end relative overflow-hidden group">
               <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/20 rounded-full blur-2xl"></div>
               <h3 className="text-xl font-bold mb-2 heading-font text-[#1B4B27]">Sustainably Sourced</h3>
               <p className="text-[#1B4B27]/80 text-sm leading-relaxed">Partnering exclusively with local regenerative farms and artisan purveyors.</p>
            </div>

            <div className="col-span-1 md:col-span-2 bg-beige-100 p-8 md:p-12 rounded-sm border border-beige-200 flex flex-col md:flex-row items-center gap-8 group cursor-pointer" onClick={() => navigate('/menu')}>
               <div className="flex-1">
                  <h3 className="text-2xl font-bold mb-4 heading-font">Explore The Menu</h3>
                  <p className="text-brand-brown/70 text-sm leading-relaxed mb-6">From precise appetizers to masterful main courses, browse our seasonal selection engineered for the perfect at-home culinary experience.</p>
                  <span className="text-brand-orange font-bold text-sm tracking-wider uppercase flex items-center gap-2 group-hover:gap-3 transition-all">Begin Order <ArrowRight className="w-4 h-4" /></span>
               </div>
               <div className="w-full md:w-1/2 h-48 bg-gray-200 rounded-sm overflow-hidden">
                  <img src="https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=800&auto=format&fit=crop&q=80" alt="Cocktails" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Info Section */}
      <section id="contact" className="py-24 bg-beige-50">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <div className="space-y-8">
            <h2 className="text-4xl heading-font text-brand-brown">Contact & Location</h2>
            
            <div className="space-y-6 text-brand-brown/80">
               <div className="flex items-start gap-4">
                 <div className="w-10 h-10 border border-brand-orange/30 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-brand-orange" />
                 </div>
                 <div>
                    <h4 className="font-bold text-brand-brown uppercase tracking-widest text-sm mb-1">Location</h4>
                    <p className="leading-relaxed">123 Artisan Alley<br/>San Francisco, CA 94102</p>
                    <a href="#" className="text-brand-orange text-sm font-bold mt-2 inline-block hover:underline">Get Directions</a>
                 </div>
               </div>

               <div className="flex items-start gap-4">
                 <div className="w-10 h-10 border border-brand-orange/30 flex items-center justify-center shrink-0">
                    <Clock className="w-5 h-5 text-brand-orange" />
                 </div>
                 <div>
                    <h4 className="font-bold text-brand-brown uppercase tracking-widest text-sm mb-1">Collection Hours</h4>
                    <p className="leading-relaxed">Mon - Thu: 4:00 PM - 9:00 PM<br/>Fri - Sun: 3:00 PM - 10:00 PM</p>
                 </div>
               </div>
            </div>
          </div>

          <div className="bg-beige-100 p-10 text-center border border-beige-200">
             <Star className="w-8 h-8 text-brand-orange mx-auto mb-6" />
             <h3 className="text-2xl heading-font mb-4">"The standard by which all digital hospitality should be measured. Flawless execution from order to pickup."</h3>
             <p className="text-sm font-bold tracking-widest uppercase text-brand-brown/60">- The Culinary Post</p>
          </div>
        </div>
      </section>
      
      {/* Footer */}
      <footer className="border-t border-beige-200 bg-beige-50 py-12 text-sm text-brand-brown/60">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
           <div>
             <span className="font-bold tracking-tight heading-font text-xl text-brand-brown block mb-2">The Curated Table</span>
             <p className="text-xs">FSSAI Lic No. 12345678901234</p>
           </div>
           
           <div className="flex flex-wrap gap-6 text-xs font-semibold uppercase tracking-widest">
             <a href="#" className="hover:text-brand-orange transition">Terms of Service</a>
             <a href="#" className="hover:text-brand-orange transition">Privacy Policy</a>
             <a href="#" className="hover:text-brand-orange transition">Refund Policy</a>
             <a href="#contact" className="hover:text-brand-orange transition">Contact Us</a>
           </div>

           <p className="text-xs">© 2026 The Curated Table. All rights reserved in India.</p>
        </div>
      </footer>
    </div>
  );
}
