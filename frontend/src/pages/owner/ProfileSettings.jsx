import { useState, useEffect } from 'react';
import axios from 'axios';
import { Save, MapPin, Phone, MessageSquare, Palette, Clock, Globe, Instagram, Facebook, Twitter, Layout } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProfileSettings() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/api/restaurant/profile', { withCredentials: true });
      setProfile(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put('/api/restaurant/profile', profile, { withCredentials: true });
      alert('Profile updated successfully');
    } catch (err) {
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleDeepUpdate = (field, subfield, value) => {
    setProfile(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        [subfield]: value
      }
    }));
  };

  if (loading) return <div className="p-8 text-brand-brown/40">Loading your settings...</div>;

  return (
    <form onSubmit={handleUpdate} className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-32">
      <div className="lg:col-span-2 space-y-8">
        
        {/* Core Identity */}
        <section className="bg-white border border-beige-200 p-8 shadow-sm">
           <h3 className="text-2xl heading-font mb-8 flex items-center gap-3">
             <Layout className="w-6 h-6 text-brand-orange" /> Restaurant Details
           </h3>
           <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Restaurant Name</label>
                    <input 
                      type="text" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})}
                      className="w-full bg-beige-50 border border-beige-200 p-4 font-bold text-brand-brown outline-none focus:border-brand-orange shadow-sm"
                    />
                 </div>
                 <div>
                    <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Phone Line</label>
                    <input 
                      type="text" value={profile.phone} onChange={e => setProfile({...profile, phone: e.target.value})}
                      className="w-full bg-beige-50 border border-beige-200 p-4 font-bold text-brand-brown outline-none focus:border-brand-orange shadow-sm"
                    />
                 </div>
              </div>

              <div>
                 <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">The Story (Description)</label>
                 <textarea 
                  value={profile.description} onChange={e => setProfile({...profile, description: e.target.value})}
                  className="w-full bg-beige-50 border border-beige-200 p-4 text-sm leading-relaxed text-brand-brown outline-none focus:border-brand-orange h-32 italic"
                 />
              </div>

              <div>
                 <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Address & Location</label>
                 <div className="flex gap-2 mb-4">
                    <input 
                      type="text" value={profile.address} onChange={e => setProfile({...profile, address: e.target.value})}
                      className="flex-grow bg-beige-50 border border-beige-200 p-4 font-medium text-brand-brown outline-none focus:border-brand-orange"
                      placeholder="Physical address..."
                    />
                    <input 
                      type="text" value={profile.city} onChange={e => setProfile({...profile, city: e.target.value})}
                      className="w-32 bg-beige-50 border border-beige-200 p-4 font-medium text-brand-brown outline-none focus:border-brand-orange text-center"
                      placeholder="City"
                    />
                 </div>
              </div>
           </div>
        </section>

        {/* Global Coordinates */}
        <section className="bg-white border border-beige-200 p-8 shadow-sm">
           <h3 className="text-2xl heading-font mb-8 flex items-center gap-3">
             <MapPin className="w-6 h-6 text-brand-orange" /> Location Settings
           </h3>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                 <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Latitude</label>
                 <input 
                  type="number" step="any" value={profile.location?.lat || 0} onChange={e => handleDeepUpdate('location', 'lat', parseFloat(e.target.value))}
                  className="w-full bg-beige-50 border border-beige-200 p-4 font-mono font-bold text-brand-brown"
                 />
              </div>
              <div>
                 <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Longitude</label>
                 <input 
                  type="number" step="any" value={profile.location?.lng || 0} onChange={e => handleDeepUpdate('location', 'lng', parseFloat(e.target.value))}
                  className="w-full bg-beige-50 border border-beige-200 p-4 font-mono font-bold text-brand-brown"
                 />
              </div>
           </div>
           <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-brand-brown/50 mb-2 block">Map Integration URL (Google Maps Embed)</label>
              <input 
                type="text" value={profile.location?.mapUrl || ''} onChange={e => handleDeepUpdate('location', 'mapUrl', e.target.value)}
                className="w-full bg-beige-50 border border-beige-200 p-4 text-xs font-mono text-brand-brown"
                placeholder="https://maps.google.com/..."
              />
           </div>
        </section>
      </div>

      <div className="space-y-8">
        {/* Dynamic Stylings */}
        <section className="bg-brand-brown text-beige-50 p-8 shadow-xl relative overflow-hidden">
           <div className="relative z-10">
             <h3 className="text-xl heading-font mb-8 flex items-center gap-3">
               <Palette className="w-6 h-6 text-brand-orange" /> Theme & Design
             </h3>
             <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-widest text-beige-300 mb-2 block">Primary Identity Color</label>
                  <div className="flex gap-4 items-center">
                    <input 
                      type="color" value={profile.brandColor} onChange={e => setProfile({...profile, brandColor: e.target.value})}
                      className="w-12 h-12 bg-transparent border-none cursor-pointer"
                    />
                    <input 
                      type="text" value={profile.brandColor} onChange={e => setProfile({...profile, brandColor: e.target.value})}
                      className="flex-grow bg-white/10 border border-white/20 p-2 text-center font-mono font-bold text-xs"
                    />
                  </div>
                </div>

                <div>
                   <label className="text-[10px] font-bold uppercase tracking-widest text-beige-300 mb-2 block">Custom Table Greeter</label>
                   <textarea 
                    value={profile.customMessage} onChange={e => setProfile({...profile, customMessage: e.target.value})}
                    className="w-full bg-white/10 border border-white/20 p-4 text-xs italic leading-relaxed text-beige-50 outline-none h-24"
                   />
                </div>
             </div>
           </div>
           <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-1/2 -translate-y-1/2"></div>
        </section>

        {/* Social Matrix */}
        <section className="bg-white border border-beige-200 p-8 shadow-sm">
           <h3 className="text-lg heading-font mb-6 border-b border-beige-100 pb-3">Social Media Links</h3>
           <div className="space-y-6">
              <div className="flex items-center gap-4">
                 <Instagram className="w-5 h-5 text-brand-brown/40" />
                 <input 
                  type="text" value={profile.socialLinks?.instagram || ''} onChange={e => handleDeepUpdate('socialLinks', 'instagram', e.target.value)}
                  className="flex-grow border-b border-beige-200 p-1 text-xs outline-none focus:border-brand-orange font-medium" 
                  placeholder="@handle"
                 />
              </div>
              <div className="flex items-center gap-4">
                 <Facebook className="w-5 h-5 text-brand-brown/40" />
                 <input 
                  type="text" value={profile.socialLinks?.facebook || ''} onChange={e => handleDeepUpdate('socialLinks', 'facebook', e.target.value)}
                  className="flex-grow border-b border-beige-200 p-1 text-xs outline-none focus:border-brand-orange font-medium" 
                  placeholder="facebook.com/..."
                 />
              </div>
              <div className="flex items-center gap-4">
                 <Twitter className="w-5 h-5 text-brand-brown/40" />
                 <input 
                  type="text" value={profile.socialLinks?.twitter || ''} onChange={e => handleDeepUpdate('socialLinks', 'twitter', e.target.value)}
                  className="flex-grow border-b border-beige-200 p-1 text-xs outline-none focus:border-brand-orange font-medium" 
                  placeholder="@handle"
                 />
              </div>
           </div>
        </section>

        <button 
          disabled={saving}
          className="w-full bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs uppercase tracking-widest py-5 shadow-2xl transition disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </form>
  );
}
