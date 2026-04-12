import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Store, 
  ShoppingCart, 
  PackageCheck, 
  LogOut 
} from 'lucide-react'; // 'npm install lucide-react' kar lena icons ke liye

const Sidebar = () => {
  const menuItems = [
    { name: 'Dashboard', path: '/buyer/dashboard', icon: <LayoutDashboard size={20} /> },
    { name: 'Marketplace', path: '/buyer/marketplace', icon: <Store size={20} /> },
    { name: 'My Cart', path: '/buyer/cart', icon: <ShoppingCart size={20} /> },
    { name: 'Orders', path: '/buyer/orders', icon: <PackageCheck size={20} /> },
  ];

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  return (
    <div className="w-64 h-screen bg-white border-r border-gray-100 flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold text-primary tracking-tight">MedXchange</h1>
        <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-1">Buyer Panel</p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                ? 'bg-primary/10 text-primary font-semibold' 
                : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
              }`
            }
          >
            {item.icon}
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-gray-50">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-red-500 hover:bg-red-50 rounded-lg transition-colors"
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;