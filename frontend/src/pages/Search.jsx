import { useNavigate } from 'react-router-dom';
import { Search as SearchIcon, ArrowLeft } from 'lucide-react';

export default function Search() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="bg-white sticky top-0 px-4 py-4 shadow-sm flex gap-3 items-center z-50">
        <button onClick={() => navigate(-1)} className="p-2 border border-slate-200 rounded-full hover:bg-slate-50">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="relative flex-grow">
          <SearchIcon className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
          <input autoFocus type="text" className="w-full bg-slate-100 border-none rounded-2xl py-3 pl-12 pr-4 font-medium focus:ring-2 focus:ring-orange-500 outline-none" placeholder="Restaurant name or dish..." />
        </div>
      </div>
      
      <div className="p-6 max-w-7xl mx-auto">
        <h3 className="font-bold text-slate-900 mb-4 text-lg">Suggestion Topics</h3>
        <div className="flex flex-wrap gap-3">
          {['Pizza', 'Burger', 'Healthy', 'Fast Delivery', 'Top Rated'].map(q => (
             <span key={q} className="px-5 py-2 hover:bg-orange-100 cursor-pointer bg-white border border-slate-200 rounded-full text-slate-700 font-medium shadow-sm transition-colors">{q}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
