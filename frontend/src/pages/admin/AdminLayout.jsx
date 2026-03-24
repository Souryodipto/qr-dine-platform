import { useContext } from 'react';
import { Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { Network, Store, Settings, LogOut } from 'lucide-react';

export default function AdminLayout() {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();

  const links = [
    { path: '/admin/dashboard', label: 'Command Center', icon: Network },
    { path: '/admin/restaurants', label: 'Tenants', icon: Store },
    { path: '/admin/plans', label: 'Subscription Plans', icon: Settings },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-beige-100 flex flex-col md:flex-row font-sans text-brand-brown">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex flex-col w-64 bg-brand-brown text-beige-50 border-r border-brand-brown shadow-xl z-20 p-6 h-screen sticky top-0">
        <div className="mb-10">
          <h1 className="text-2xl heading-font font-bold text-white">Platform Core</h1>
          <p className="text-[10px] text-brand-orange uppercase tracking-widest mt-1">Super Admin Panel</p>
        </div>

        <nav className="flex-grow space-y-2">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.path);
            return (
              <Link 
                key={link.path} 
                to={link.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-sm text-sm font-bold tracking-wide transition-colors ${active ? 'bg-red-700 text-white' : 'text-beige-50/70 hover:bg-white/10 hover:text-white'}`}
              >
                <Icon className="w-5 h-5" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <button 
          onClick={logout}
          className="mt-auto flex items-center gap-3 px-4 py-3 text-sm font-bold tracking-wide text-beige-50/50 hover:text-white hover:bg-white/10 transition-colors rounded-sm"
        >
          <LogOut className="w-5 h-5" />
          Terminate Session
        </button>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow flex flex-col min-w-0 md:h-screen overflow-y-auto bg-beige-50">
        {/* Mobile Header */}
        <header className="md:hidden bg-brand-brown text-white p-4 sticky top-0 z-10 flex justify-between items-center shadow-lg">
          <h1 className="text-xl heading-font font-bold">Platform Core</h1>
          <button onClick={logout} className="p-2 text-white/60"><LogOut className="w-5 h-5"/></button>
        </header>

        {/* Mobile Nav */}
        <nav className="md:hidden bg-white flex overflow-x-auto hide-scrollbar border-b border-beige-200">
          {links.map((link) => {
            const active = isActive(link.path);
            return (
              <Link key={link.path} to={link.path} className={`whitespace-nowrap px-6 py-4 text-[10px] font-bold uppercase tracking-widest border-b-2 transition ${active ? 'border-red-700 text-red-700' : 'border-transparent text-brand-brown/60'}`}>
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex-grow p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
