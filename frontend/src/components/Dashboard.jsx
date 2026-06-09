import { useEffect, useState } from "react";
import api from "../api";
import {
  Package,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  AlertTriangle,
  Activity,
  Calendar,
  Users
} from "lucide-react";

export default function Dashboard() {
  const [items, setItems] = useState([]);
  const [sales, setSales] = useState([]);
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [itemsRes, salesRes, summaryRes] = await Promise.all([
        api.get("/items"),
        api.get("/sales"),
        api.get("/stock/summary"),
      ]);
      setItems(itemsRes.data);
      setSales(salesRes.data);
      setSummary(summaryRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const totalItems = items.length;
  const totalStockValue = items.reduce((sum, item) => sum + (item.Quantity * item.UnitPrice), 0);
  const totalSales = sales.length;
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.TotalPrice, 0);
  const lowStockItems = summary.filter(item => item.CurrentQuantity < 10);

  const stats = [
    { label: "TOTAL PRODUCTS", value: totalItems, icon: Package, color: "#00f3ff", bg: "rgba(0,243,255,0.1)", border: "#00f3ff" },
    { label: "TOTAL SALES", value: totalSales, icon: ShoppingCart, color: "#00ff88", bg: "rgba(0,255,136,0.1)", border: "#00ff88" },
    { label: "TOTAL REVENUE", value: `RWF ${totalRevenue.toLocaleString()}`, icon: DollarSign, color: "#ffd700", bg: "rgba(255,215,0,0.1)", border: "#ffd700" },
    { label: "STOCK VALUE", value: `RWF ${totalStockValue.toLocaleString()}`, icon: TrendingUp, color: "#b200ff", bg: "rgba(178,0,255,0.1)", border: "#b200ff" },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2">
          <div className="w-1 h-8 bg-gradient-to-b from-[#00f3ff] to-[#ff00e6]"></div>
          <h1 className="text-4xl font-black tracking-wider text-[#00f3ff]" style={{ textShadow: "0 0 10px #00f3ff, 0 0 20px #00f3ff" }}>
            DASHBOARD
          </h1>
        </div>
        <p className="text-[#00ff88]/70 mt-2 font-mono text-sm tracking-wider pl-4">
          &gt; SALES RECORDS MANAGEMENT SYSTEM // OVERVIEW
        </p>
        <div className="w-full h-px bg-gradient-to-r from-[#00f3ff] to-transparent mt-4"></div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-2 border-[#00f3ff] border-t-transparent rounded-full animate-spin" style={{ boxShadow: "0 0 10px #00f3ff" }}></div>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div 
                  key={i} 
                  className="border p-6 transition-all duration-300 hover:scale-105"
                  style={{ backgroundColor: stat.bg, borderColor: stat.border, boxShadow: `0 0 15px ${stat.border}20` }}
                >
                  <div className="flex items-center justify-between mb-4">
                    <Icon size={28} style={{ color: stat.color, filter: `drop-shadow(0 0 5px ${stat.color})` }} />
                    <span className="text-2xl font-black text-white">{stat.value}</span>
                  </div>
                  <p className="text-gray-400 text-xs font-mono tracking-wider">{stat.label}</p>
                </div>
              );
            })}
          </div>

          {/* Low Stock Alert */}
          {lowStockItems.length > 0 && (
            <div className="mb-8 border-2 border-[#ff00e6] p-6" style={{ backgroundColor: "rgba(255,0,230,0.05)", boxShadow: "0 0 20px rgba(255,0,230,0.2)" }}>
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="text-[#ff00e6] animate-pulse" size={24} style={{ filter: "drop-shadow(0 0 5px #ff00e6)" }} />
                <h2 className="text-xl font-black text-[#ff00e6]" style={{ textShadow: "0 0 5px #ff00e6" }}>LOW STOCK ALERT</h2>
                <span className="text-[#ff00e6] font-mono text-xs animate-neon-pulse">⚠️ CRITICAL</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-[#ff00e6]/30">
                      <th className="p-2 text-[#ff00e6]/80 text-xs font-mono">ITEM NAME</th>
                      <th className="p-2 text-[#ff00e6]/80 text-xs font-mono">SPEC</th>
                      <th className="p-2 text-[#ff00e6]/80 text-xs font-mono">STOCK</th>
                      <th className="p-2 text-[#ff00e6]/80 text-xs font-mono">STATUS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {lowStockItems.map((item, index) => (
                      <tr key={index} className="border-b border-[#ff00e6]/10">
                        <td className="p-2 text-white font-mono text-sm">{item.ItemName}</td>
                        <td className="p-2 text-gray-400 text-sm">{item.Specification || "-"}</td>
                        <td className="p-2 text-[#ff00e6] font-bold">{item.CurrentQuantity}</td>
                        <td className="p-2">
                          <span className={`text-xs font-mono px-2 py-1 border ${item.CurrentQuantity === 0 ? 'border-[#ff00e6] text-[#ff00e6]' : 'border-[#ffd700] text-[#ffd700]'}`}>
                            {item.CurrentQuantity === 0 ? "OUT OF STOCK" : "LOW STOCK"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Recent Sales */}
          <div className="border border-[#00f3ff] p-6" style={{ backgroundColor: "rgba(0,243,255,0.03)", boxShadow: "0 0 15px rgba(0,243,255,0.1)" }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <ShoppingCart className="text-[#00f3ff]" size={22} style={{ filter: "drop-shadow(0 0 5px #00f3ff)" }} />
                <h2 className="text-xl font-black text-[#00f3ff]" style={{ textShadow: "0 0 5px #00f3ff" }}>RECENT SALES</h2>
              </div>
              <div className="flex items-center gap-2 text-[#00ff88]/50 text-xs font-mono">
                <Calendar size={12} />
                <span>LAST 5 TRANSACTIONS</span>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="border-b border-[#00f3ff]/20">
                  <tr>
                    <th className="p-2 text-[#00f3ff]/60 text-xs font-mono">DATE</th>
                    <th className="p-2 text-[#00f3ff]/60 text-xs font-mono">CUSTOMER</th>
                    <th className="p-2 text-[#00f3ff]/60 text-xs font-mono">TOTAL</th>
                  </tr>
                </thead>
                <tbody>
                  {sales.slice(0, 5).map((sale) => (
                    <tr key={sale._id} className="border-b border-[#00f3ff]/10 hover:bg-[#00f3ff]/5 transition-colors">
                      <td className="p-2 font-mono text-sm text-gray-300">{new Date(sale.SaleDate).toLocaleDateString()}</td>
                      <td className="p-2 font-medium text-white">{sale.CustomerName}</td>
                      <td className="p-2 font-mono text-sm text-[#00ff88]">RWF {sale.TotalPrice.toLocaleString()}</td>
                    </tr>
                  ))}
                  {sales.length === 0 && (
                    <tr>
                      <td colSpan="3" className="p-8 text-center text-gray-500 font-mono">NO SALES RECORDED</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}