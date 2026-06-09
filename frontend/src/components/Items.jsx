import { useEffect, useState } from "react";
import api from "../api";
import { Plus, Edit, Trash2, Search, X, Package } from "lucide-react";

export default function Items() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    ItemName: "",
    Specification: "",
    UnitMeasure: "",
    Quantity: 0,
    UnitPrice: 0,
    TotalQuantity: 0
  });

  const fetchItems = async () => {
    try {
      const res = await api.get("/items");
      setItems(res.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await api.put(`/items/${editingItem._id}`, formData);
      } else {
        await api.post("/items", formData);
      }
      fetchItems();
      setShowModal(false);
      resetForm();
    } catch (err) {
      console.log(err);
      alert(err.response?.data?.msg || "Error saving item");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      try {
        await api.delete(`/items/${id}`);
        fetchItems();
      } catch (err) {
        alert(err.response?.data?.msg || "Error deleting item");
      }
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      ItemName: item.ItemName,
      Specification: item.Specification || "",
      UnitMeasure: item.UnitMeasure || "",
      Quantity: item.Quantity,
      UnitPrice: item.UnitPrice,
      TotalQuantity: item.TotalQuantity
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setEditingItem(null);
    setFormData({
      ItemName: "",
      Specification: "",
      UnitMeasure: "",
      Quantity: 0,
      UnitPrice: 0,
      TotalQuantity: 0
    });
  };

  const filteredItems = items.filter(item =>
    item.ItemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.Specification?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalItems = items.length;
  const totalValue = items.reduce((sum, item) => sum + (item.Quantity * item.UnitPrice), 0);
  const lowStockCount = items.filter(item => item.Quantity < 10).length;

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2">
          <div className="w-1 h-8 bg-gradient-to-b from-[#00ff88] to-[#00f3ff]"></div>
          <h1 className="text-4xl font-black tracking-wider text-[#00ff88]" style={{ textShadow: "0 0 10px #00ff88, 0 0 20px #00ff88" }}>
            INVENTORY
          </h1>
        </div>
        <p className="text-[#00f3ff]/70 mt-2 font-mono text-sm tracking-wider pl-4">
          &gt; MANAGE PRODUCTS // STOCK CONTROL
        </p>
        <div className="w-full h-px bg-gradient-to-r from-[#00ff88] to-transparent mt-4"></div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="border p-6" style={{ backgroundColor: "rgba(0,243,255,0.05)", borderColor: "#00f3ff", boxShadow: "0 0 15px rgba(0,243,255,0.15)" }}>
          <div className="flex items-center justify-between mb-2">
            <Package size={24} style={{ color: "#00f3ff", filter: "drop-shadow(0 0 5px #00f3ff)" }} />
            <span className="text-3xl font-black text-white">{totalItems}</span>
          </div>
          <p className="text-[#00f3ff] text-xs font-mono tracking-wider">TOTAL PRODUCTS</p>
        </div>
        
        <div className="border p-6" style={{ backgroundColor: "rgba(0,255,136,0.05)", borderColor: "#00ff88", boxShadow: "0 0 15px rgba(0,255,136,0.15)" }}>
          <div className="flex items-center justify-between mb-2">
            <Package size={24} style={{ color: "#00ff88", filter: "drop-shadow(0 0 5px #00ff88)" }} />
            <span className="text-2xl font-black text-white">RWF {totalValue.toLocaleString()}</span>
          </div>
          <p className="text-[#00ff88] text-xs font-mono tracking-wider">TOTAL VALUE</p>
        </div>
        
        <div className="border p-6" style={{ backgroundColor: "rgba(255,0,230,0.05)", borderColor: "#ff00e6", boxShadow: "0 0 15px rgba(255,0,230,0.15)" }}>
          <div className="flex items-center justify-between mb-2">
            <Package size={24} style={{ color: "#ff00e6", filter: "drop-shadow(0 0 5px #ff00e6)" }} />
            <span className="text-3xl font-black text-white">{lowStockCount}</span>
          </div>
          <p className="text-[#ff00e6] text-xs font-mono tracking-wider">LOW STOCK</p>
        </div>
      </div>

      {/* Search and Add */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-[#00f3ff]" size={18} />
          <input
            type="text"
            placeholder="SEARCH ITEMS..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full border p-3 pl-10 outline-none font-mono text-sm"
            style={{ backgroundColor: "transparent", borderColor: "#00f3ff", color: "white" }}
          />
        </div>
        <button
          onClick={() => { resetForm(); setShowModal(true); }}
          className="px-6 py-3 font-bold flex items-center gap-2 transition-all duration-300 hover:scale-105"
          style={{ backgroundColor: "#00ff88", color: "#000", boxShadow: "0 0 20px #00ff88" }}
        >
          <Plus size={18} /> ADD ITEM
        </button>
      </div>

      {/* Items Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-2 border-[#00ff88] border-t-transparent rounded-full animate-spin" style={{ boxShadow: "0 0 10px #00ff88" }}></div>
        </div>
      ) : (
        <div className="border overflow-hidden" style={{ borderColor: "#00ff88", boxShadow: "0 0 20px rgba(0,255,136,0.1)" }}>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead style={{ backgroundColor: "rgba(0,255,136,0.1)" }}>
                <tr>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider">ITEM NAME</th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider">SPEC</th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider">UNIT</th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider">QTY</th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider">PRICE</th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider">VALUE</th>
                  <th className="p-3 text-[#00ff88] font-mono text-xs tracking-wider">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.length === 0 ? (
                  <tr><td colSpan="7" className="p-8 text-center text-gray-500 font-mono">NO ITEMS FOUND</td></tr>
                ) : (
                  filteredItems.map((item) => (
                    <tr key={item._id} className="border-t transition-colors hover:bg-white/5" style={{ borderColor: "rgba(0,255,136,0.2)" }}>
                      <td className="p-3 font-bold text-white">{item.ItemName}</td>
                      <td className="p-3 text-gray-400 text-sm font-mono">{item.Specification || "-"}</td>
                      <td className="p-3 text-gray-400 text-sm">{item.UnitMeasure || "-"}</td>
                      <td className="p-3"><span className={`font-mono text-sm font-bold ${item.Quantity < 10 ? 'text-[#ff00e6]' : 'text-white'}`}>{item.Quantity}</span></td>
                      <td className="p-3 font-mono text-sm text-[#00f3ff]">RWF {item.UnitPrice.toLocaleString()}</td>
                      <td className="p-3 font-mono text-sm font-bold text-[#00ff88]">RWF {(item.Quantity * item.UnitPrice).toLocaleString()}</td>
                      <td className="p-3"><div className="flex gap-2">
                        <button onClick={() => handleEdit(item)} className="p-1.5 border transition-colors hover:bg-[#00f3ff] hover:text-black" style={{ borderColor: "#00f3ff", color: "#00f3ff" }}><Edit size={16} /></button>
                        <button onClick={() => handleDelete(item._id)} className="p-1.5 border transition-colors hover:bg-[#ff00e6] hover:text-black" style={{ borderColor: "#ff00e6", color: "#ff00e6" }}><Trash2 size={16} /></button>
                      </div></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="border w-full max-w-md" style={{ backgroundColor: "#0a0a0f", borderColor: "#00f3ff", boxShadow: "0 0 30px rgba(0,243,255,0.3)" }}>
            <div className="p-4 flex justify-between items-center" style={{ borderBottom: "1px solid #00f3ff" }}>
              <h2 className="font-black text-xl text-[#00f3ff]">{editingItem ? "EDIT ITEM" : "ADD ITEM"}</h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="text-gray-400 hover:text-[#00f3ff]"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div><label className="block text-xs font-mono text-[#00f3ff] mb-1">ITEM NAME *</label><input type="text" value={formData.ItemName} onChange={(e) => setFormData({ ...formData, ItemName: e.target.value })} className="w-full border p-2 outline-none font-mono text-sm" style={{ backgroundColor: "transparent", borderColor: "#00f3ff", color: "white" }} required /></div>
              <div><label className="block text-xs font-mono text-[#00f3ff] mb-1">SPECIFICATION</label><input type="text" value={formData.Specification} onChange={(e) => setFormData({ ...formData, Specification: e.target.value })} className="w-full border p-2 outline-none font-mono text-sm" style={{ backgroundColor: "transparent", borderColor: "#00f3ff", color: "white" }} /></div>
              <div><label className="block text-xs font-mono text-[#00f3ff] mb-1">UNIT MEASURE</label><input type="text" placeholder="pcs, kg, m, liters" value={formData.UnitMeasure} onChange={(e) => setFormData({ ...formData, UnitMeasure: e.target.value })} className="w-full border p-2 outline-none font-mono text-sm" style={{ backgroundColor: "transparent", borderColor: "#00f3ff", color: "white" }} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs font-mono text-[#00f3ff] mb-1">QUANTITY</label><input type="number" value={formData.Quantity} onChange={(e) => setFormData({ ...formData, Quantity: parseInt(e.target.value) || 0 })} className="w-full border p-2 outline-none font-mono text-sm" style={{ backgroundColor: "transparent", borderColor: "#00f3ff", color: "white" }} /></div>
                <div><label className="block text-xs font-mono text-[#00f3ff] mb-1">UNIT PRICE (RWF)</label><input type="number" value={formData.UnitPrice} onChange={(e) => setFormData({ ...formData, UnitPrice: parseInt(e.target.value) || 0 })} className="w-full border p-2 outline-none font-mono text-sm" style={{ backgroundColor: "transparent", borderColor: "#00f3ff", color: "white" }} required /></div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 py-2 font-bold" style={{ backgroundColor: "#00f3ff", color: "#000" }}>{editingItem ? "UPDATE" : "SAVE"}</button>
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 border py-2 font-mono transition-colors hover:bg-white/10" style={{ borderColor: "#ff00e6", color: "#ff00e6" }}>CANCEL</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}