import { useContext } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Home, ListOrdered, MenuSquare, LayoutGrid, LogOut, Tag, Settings } from 'lucide-react';

export default function OwnerLayout() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const links = [
    { path: '/owner/dashboard', label: 'Dashboard', icon: Home },
    { path: '/owner/orders', label: 'Live Orders', icon: ListOrdered },
    { path: '/owner/menu', label: 'My Menu', icon: MenuSquare },
    { path: '/owner/tables', label: 'Tables & QR', icon: LayoutGrid },
    { path: '/owner/coupons', label: 'Offers', icon: Tag },
    { path: '/owner/profile', label: 'Settings', icon: Settings },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-beige-100 flex flex-col md:flex-row font-sans text-brand-brown">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-beige-200 shadow-sm z-10 p-6 h-screen sticky top-0">
        <div className="mb-10">
          <h1 className="text-2xl heading-font font-bold">{user?.name || 'Restaurant'}</h1>
          <p className="text-[10px] text-brand-brown/50 tracking-widest uppercase mt-1">Control Center</p>
        </div>

        <nav className="flex-grow space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link 
                key={link.path} 
                to={link.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-sm text-sm font-bold tracking-wide transition-colors ${active ? 'bg-brand-orange text-white' : 'text-brand-brown hover:bg-beige-50 hover:text-brand-orange'}`}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <button 
          onClick={logout}
          className="mt-auto flex items-center gap-3 px-4 py-3 text-sm font-bold tracking-wide text-brand-brown/60 hover:text-red-700 hover:bg-red-50 transition-colors rounded-sm"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col min-w-0 md:h-screen overflow-y-auto">
        {/* Mobile Header */}
        <header className="md:hidden bg-white border-b border-beige-200 p-4 sticky top-0 z-10 flex justify-between items-center">
          <h1 className="text-xl heading-font font-bold">{user?.name}</h1>
          <button onClick={logout} className="p-2 text-brand-brown/60"><LogOut className="w-5 h-5"/></button>
        </header>
        
        {/* Mobile Nav */}
        <nav className="md:hidden bg-white flex overflow-x-auto hide-scrollbar border-b border-beige-200">
          {links.map((link) => {
            const active = isActive(link.path);
            return (
              <Link key={link.path} to={link.path} className={`whitespace-nowrap px-4 py-3 text-[10px] font-bold uppercase tracking-widest border-b-2 transition ${active ? 'border-brand-orange text-brand-orange' : 'border-transparent text-brand-brown/60'}`}>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex-grow p-4 sm:p-6 lg:p-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
