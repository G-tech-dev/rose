import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  BarChart3, 
  FileText,
  LogOut,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Sidebar({ active, setActive, isCollapsed, setIsCollapsed }) {
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem("user");
    navigate("/");
  };

  const menuItems = [
    { id: "dashboard", label: "DASHBOARD", icon: LayoutDashboard, color: "#00f3ff", glow: "rgba(0,243,255,0.3)" },
    { id: "items", label: "ITEMS", icon: Package, color: "#00ff88", glow: "rgba(0,255,136,0.3)" },
    { id: "sales", label: "SALES", icon: ShoppingCart, color: "#ff00e6", glow: "rgba(255,0,230,0.3)" },
    { id: "summary", label: "STOCK", icon: BarChart3, color: "#ffd700", glow: "rgba(255,215,0,0.3)" },
    { id: "reports", label: "REPORTS", icon: FileText, color: "#b200ff", glow: "rgba(178,0,255,0.3)" },
  ];

  return (
    <>
      <div 
        className={`fixed inset-0 bg-black/70 z-20 lg:hidden transition-all duration-300 ${!isCollapsed ? 'opacity-100 visible' : 'opacity-0 invisible'}`} 
        onClick={() => setIsCollapsed(true)} 
      />
      
      <aside className={`
        fixed lg:relative z-30 h-screen transition-all duration-300
        bg-[#0a0a0f] border-r border-[#00f3ff] shadow-[5px_0_20px_rgba(0,243,255,0.15)]
        ${isCollapsed ? 'w-20' : 'w-72'}
      `}>
        <div className="relative p-6 border-b border-[#00f3ff]/30">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 border-2 border-[#ff00e6] rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(255,0,230,0.5)]">
              <ShoppingCart className="text-[#ff00e6]" size={18} />
            </div>
            {!isCollapsed && (
              <div>
                <h1 className="text-xl font-black tracking-wider text-[#00f3ff]" style={{ textShadow: "0 0 5px #00f3ff, 0 0 10px #00f3ff" }}>SRMS</h1>
                <p className="text-[8px] text-[#00ff88] tracking-wider font-mono">V.2.0.4 // ONLINE</p>
              </div>
            )}
          </div>
          
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="absolute -right-3 top-8 bg-[#0a0a0f] border border-[#00f3ff] rounded-full p-1 hover:border-[#ff00e6] transition-colors"
          >
            {isCollapsed ? <ChevronRight size={14} className="text-[#00f3ff]" /> : <ChevronLeft size={14} className="text-[#00f3ff]" />}
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActive(item.id)}
                onMouseEnter={() => setHovered(item.id)}
                onMouseLeave={() => setHovered(null)}
                className={`
                  relative w-full flex items-center gap-3 px-4 py-3 transition-all duration-300 font-mono text-sm tracking-wider
                  ${isCollapsed ? 'justify-center' : ''}
                  ${isActive 
                    ? 'border-l-4 bg-white/5 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }
                `}
                style={isActive ? { borderLeftColor: item.color } : {}}
              >
                <Icon size={20} style={{ color: item.color }} />
                {!isCollapsed && <span>{item.label}</span>}
                {isActive && (
                  <div className="absolute right-3 w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: item.color, boxShadow: `0 0 5px ${item.color}` }}></div>
                )}
                {isCollapsed && hovered === item.id && (
                  <div className="fixed left-20 ml-2 px-3 py-2 bg-[#0a0a0f] border border-[#00f3ff] text-[#00f3ff] text-xs font-mono whitespace-nowrap z-50 shadow-[0_0_10px_rgba(0,243,255,0.3)]">
                    {item.label}
                  </div>
                )}
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#00f3ff]/30">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-4 py-3 font-mono text-sm text-[#ff00e6] hover:bg-[#ff00e6]/10 transition-colors ${isCollapsed ? 'justify-center' : ''}`}
          >
            <LogOut size={20} />
            {!isCollapsed && <span>LOGOUT</span>}
          </button>
        </div>
      </aside>
    </>
  );
}