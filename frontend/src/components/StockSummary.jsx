import { useEffect, useState } from "react";
import api from "../api";
import { Search, Package, DollarSign, AlertTriangle, BarChart3, TrendingUp, Layers } from "lucide-react";

export default function StockSummary() {
  const [summary, setSummary] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("itemName");
  const [sortOrder, setSortOrder] = useState("asc");

  const fetchSummary = async () => {
    try {
      const res = await api.get("/stock/summary");
      setSummary(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const getStockStatus = (quantity) => {
    if (quantity === 0) return { label: "OUT OF STOCK", color: "#ff00e6", bg: "rgba(255,0,230,0.1)" };
    if (quantity < 10) return { label: "LOW STOCK", color: "#ffd700", bg: "rgba(255,215,0,0.1)" };
    if (quantity < 50) return { label: "MODERATE", color: "#00f3ff", bg: "rgba(0,243,255,0.1)" };
    return { label: "ADEQUATE", color: "#00ff88", bg: "rgba(0,255,136,0.1)" };
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
  };

  const getSortIcon = (field) => {
    if (sortBy !== field) return null;
    return sortOrder === "asc" ? "↑" : "↓";
  };

  const filteredSummary = summary
    .filter(item => item.ItemName.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      let aVal, bVal;
      switch(sortBy) {
        case "itemName":
          aVal = a.ItemName;
          bVal = b.ItemName;
          break;
        case "quantity":
          aVal = a.CurrentQuantity;
          bVal = b.CurrentQuantity;
          break;
        case "value":
          aVal = a.ValueInStock;
          bVal = b.ValueInStock;
          break;
        case "unitPrice":
          aVal = a.UnitPrice;
          bVal = b.UnitPrice;
          break;
        default:
          aVal = a.ItemName;
          bVal = b.ItemName;
      }
      if (sortOrder === "asc") return aVal > bVal ? 1 : -1;
      return aVal < bVal ? 1 : -1;
    });

  const totalValue = summary.reduce((sum, item) => sum + item.ValueInStock, 0);
  const totalItems = summary.reduce((sum, item) => sum + item.CurrentQuantity, 0);
  const totalProducts = summary.length;
  const lowStockCount = summary.filter(item => item.CurrentQuantity < 10 && item.CurrentQuantity > 0).length;
  const outOfStockCount = summary.filter(item => item.CurrentQuantity === 0).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2">
          <div className="w-1 h-8 bg-gradient-to-b from-[#00f3ff] to-[#00ff88]"></div>
          <h1 className="text-4xl font-black tracking-wider text-[#00f3ff]" style={{ textShadow: "0 0 10px #00f3ff, 0 0 20px #00f3ff" }}>
            STOCK SUMMARY
          </h1>
        </div>
        <p className="text-[#00ff88]/70 mt-2 font-mono text-sm tracking-wider pl-4">
          &gt; CURRENT INVENTORY STATUS // REAL-TIME DATA
        </p>
        <div className="w-full h-px bg-gradient-to-r from-[#00f3ff] to-transparent mt-4"></div>
      </div>

     

      {/* Stock Distribution Bar */}
      <div className="border p-6 mb-8" style={{ backgroundColor: "rgba(178,0,255,0.03)", borderColor: "#b200ff", boxShadow: "0 0 15px rgba(178,0,255,0.1)" }}>
        <h3 className="font-black mb-4 flex items-center gap-2" style={{ color: "#b200ff", textShadow: "0 0 5px #b200ff" }}>
          <BarChart3 size={18} /> STOCK DISTRIBUTION
        </h3>
        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span style={{ color: "#00ff88" }}>ADEQUATE (≥50)</span>
              <span className="text-white">{summary.filter(i => i.CurrentQuantity >= 50).length}</span>
            </div>
            <div className="h-3" style={{ backgroundColor: "rgba(0,255,136,0.2)", border: "1px solid #00ff88" }}>
              <div className="h-full transition-all duration-500" style={{ width: `${(summary.filter(i => i.CurrentQuantity >= 50).length / totalProducts) * 100}%`, backgroundColor: "#00ff88", boxShadow: "0 0 5px #00ff88" }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span style={{ color: "#00f3ff" }}>MODERATE (10-49)</span>
              <span className="text-white">{summary.filter(i => i.CurrentQuantity >= 10 && i.CurrentQuantity < 50).length}</span>
            </div>
            <div className="h-3" style={{ backgroundColor: "rgba(0,243,255,0.2)", border: "1px solid #00f3ff" }}>
              <div className="h-full transition-all duration-500" style={{ width: `${(summary.filter(i => i.CurrentQuantity >= 10 && i.CurrentQuantity < 50).length / totalProducts) * 100}%`, backgroundColor: "#00f3ff", boxShadow: "0 0 5px #00f3ff" }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span style={{ color: "#ffd700" }}>LOW STOCK (1-9)</span>
              <span className="text-white">{lowStockCount}</span>
            </div>
            <div className="h-3" style={{ backgroundColor: "rgba(255,215,0,0.2)", border: "1px solid #ffd700" }}>
              <div className="h-full transition-all duration-500" style={{ width: `${(lowStockCount / totalProducts) * 100}%`, backgroundColor: "#ffd700", boxShadow: "0 0 5px #ffd700" }} />
            </div>
          </div>
          <div>
            <div className="flex justify-between text-xs font-mono mb-1">
              <span style={{ color: "#ff00e6" }}>OUT OF STOCK (0)</span>
              <span className="text-white">{outOfStockCount}</span>
            </div>
            <div className="h-3" style={{ backgroundColor: "rgba(255,0,230,0.2)", border: "1px solid #ff00e6" }}>
              <div className="h-full transition-all duration-500" style={{ width: `${(outOfStockCount / totalProducts) * 100}%`, backgroundColor: "#ff00e6", boxShadow: "0 0 5px #ff00e6" }} />
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2" size={18} style={{ color: "#00f3ff" }} />
          <input
            type="text"
            placeholder="SEARCH BY ITEM NAME..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border p-3 pl-10 outline-none font-mono text-sm"
            style={{ backgroundColor: "transparent", borderColor: "#00f3ff", color: "white" }}
          />
        </div>
      </div>

      {/* Stock Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-2 border-[#00f3ff] border-t-transparent rounded-full animate-spin" style={{ boxShadow: "0 0 10px #00f3ff" }}></div>
        </div>
      ) : (
        <div className="border overflow-hidden" style={{ borderColor: "#00ff88", boxShadow: "0 0 20px rgba(0,255,136,0.1)" }}>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead style={{ backgroundColor: "rgba(0,255,136,0.1)" }}>
                <tr>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider cursor-pointer hover:bg-white/5 transition-colors" onClick={() => handleSort("itemName")}>
                    ITEM NAME {getSortIcon("itemName")}
                  </th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider">SPECIFICATION</th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider">UNIT</th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider cursor-pointer hover:bg-white/5 transition-colors" onClick={() => handleSort("unitPrice")}>
                    UNIT PRICE {getSortIcon("unitPrice")}
                  </th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider cursor-pointer hover:bg-white/5 transition-colors" onClick={() => handleSort("quantity")}>
                    QUANTITY {getSortIcon("quantity")}
                  </th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider cursor-pointer hover:bg-white/5 transition-colors" onClick={() => handleSort("value")}>
                    VALUE {getSortIcon("value")}
                  </th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {filteredSummary.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="p-8 text-center text-gray-500 font-mono">
                      <AlertTriangle className="mx-auto mb-2" size={32} style={{ color: "#ff00e6" }} />
                      NO ITEMS FOUND
                    </td>
                  </tr>
                ) : (
                  filteredSummary.map((item, idx) => {
                    const status = getStockStatus(item.CurrentQuantity);
                    return (
                      <tr key={idx} className="border-t transition-colors hover:bg-white/5" style={{ borderColor: "rgba(0,255,136,0.2)" }}>
                        <td className="p-3 font-bold text-white">{item.ItemName}</td>
                        <td className="p-3 text-gray-400 text-sm font-mono">{item.Specification || "-"}</td>
                        <td className="p-3 text-gray-400 text-sm">{item.UnitMeasure || "-"}</td>
                        <td className="p-3 font-mono text-sm" style={{ color: "#00f3ff" }}>RWF {item.UnitPrice.toLocaleString()}</td>
                        <td className="p-3">
                          <span className={`font-mono text-sm font-bold ${item.CurrentQuantity < 10 ? 'text-[#ffd700]' : 'text-white'}`}>
                            {item.CurrentQuantity}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-sm font-bold" style={{ color: "#00ff88" }}>RWF {item.ValueInStock.toLocaleString()}</td>
                        <td className="p-3">
                          <span className="text-xs font-mono px-2 py-1 border" style={{ color: status.color, borderColor: status.color, backgroundColor: status.bg }}>
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}