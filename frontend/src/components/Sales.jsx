import { useEffect, useState } from "react";
import api from "../api";
import { Plus, Trash2, ShoppingCart, X, User, Package, DollarSign, Receipt, Minus, Plus as PlusIcon, Calendar, TrendingUp } from "lucide-react";

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState(null);
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [selectedItem, setSelectedItem] = useState("");
  const [quantity, setQuantity] = useState(1);

  const fetchData = async () => {
    try {
      const [salesRes, itemsRes] = await Promise.all([
        api.get("/sales"),
        api.get("/items")
      ]);
      setSales(salesRes.data);
      setItems(itemsRes.data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addToCart = () => {
    if (!selectedItem || quantity <= 0) return;
    
    const item = items.find(i => i._id === selectedItem);
    if (!item) return;
    
    if (quantity > item.Quantity) {
      alert(`Insufficient stock! Available: ${item.Quantity}`);
      return;
    }
    
    const existingItem = cart.find(c => c.item_id === selectedItem);
    if (existingItem) {
      if (existingItem.QuantitySold + quantity > item.Quantity) {
        alert(`Insufficient stock! Available: ${item.Quantity}`);
        return;
      }
      setCart(cart.map(c => 
        c.item_id === selectedItem 
          ? { ...c, QuantitySold: c.QuantitySold + quantity, SubTotalPrice: (c.QuantitySold + quantity) * item.UnitPrice }
          : c
      ));
    } else {
      setCart([...cart, {
        item_id: item._id,
        ItemName: item.ItemName,
        QuantitySold: quantity,
        UnitPrice: item.UnitPrice,
        SubTotalPrice: quantity * item.UnitPrice
      }]);
    }
    
    setSelectedItem("");
    setQuantity(1);
  };

  const removeFromCart = (index) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const updateQuantity = (index, newQuantity) => {
    if (newQuantity < 1) return;
    const item = cart[index];
    const originalItem = items.find(i => i._id === item.item_id);
    if (newQuantity > originalItem.Quantity) {
      alert(`Insufficient stock! Available: ${originalItem.Quantity}`);
      return;
    }
    const newCart = [...cart];
    newCart[index].QuantitySold = newQuantity;
    newCart[index].SubTotalPrice = newQuantity * newCart[index].UnitPrice;
    setCart(newCart);
  };

  const handleSubmitSale = async () => {
    if (!customerName.trim()) {
      alert("Please enter customer name");
      return;
    }
    if (cart.length === 0) {
      alert("Please add items to the sale");
      return;
    }
    
    try {
      await api.post("/sales", {
        CustomerName: customerName,
        items: cart.map(item => ({
          item_id: item.item_id,
          QuantitySold: item.QuantitySold
        }))
      });
      
      setShowModal(false);
      setCart([]);
      setCustomerName("");
      fetchData();
      alert("Sale completed successfully!");
    } catch (err) {
      alert(err.response?.data?.msg || "Error processing sale");
    }
  };

  const viewSaleDetails = async (saleId) => {
    try {
      const res = await api.get(`/sales/${saleId}`);
      setSelectedSale(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.SubTotalPrice, 0);
  const todaySales = sales.filter(sale => new Date(sale.SaleDate).toDateString() === new Date().toDateString());
  const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.TotalPrice, 0);

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-2">
          <div className="w-1 h-8 bg-gradient-to-b from-[#ff00e6] to-[#00f3ff]"></div>
          <h1 className="text-4xl font-black tracking-wider text-[#ff00e6]" style={{ textShadow: "0 0 10px #ff00e6, 0 0 20px #ff00e6" }}>
            SALES
          </h1>
        </div>
        <p className="text-[#00ff88]/70 mt-2 font-mono text-sm tracking-wider pl-4">
          &gt; MANAGE TRANSACTIONS // POINT OF SALE
        </p>
        <div className="w-full h-px bg-gradient-to-r from-[#ff00e6] to-transparent mt-4"></div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="border p-6" style={{ backgroundColor: "rgba(0,243,255,0.05)", borderColor: "#00f3ff", boxShadow: "0 0 15px rgba(0,243,255,0.15)" }}>
          <div className="flex items-center justify-between mb-2">
            <ShoppingCart size={24} style={{ color: "#00f3ff", filter: "drop-shadow(0 0 5px #00f3ff)" }} />
            <span className="text-3xl font-black text-white">{todaySales.length}</span>
          </div>
          <p className="text-[#00f3ff] text-xs font-mono tracking-wider">TODAY'S SALES</p>
        </div>
        
        <div className="border p-6" style={{ backgroundColor: "rgba(0,255,136,0.05)", borderColor: "#00ff88", boxShadow: "0 0 15px rgba(0,255,136,0.15)" }}>
          <div className="flex items-center justify-between mb-2">
            <DollarSign size={24} style={{ color: "#00ff88", filter: "drop-shadow(0 0 5px #00ff88)" }} />
            <span className="text-2xl font-black text-white">RWF {todayRevenue.toLocaleString()}</span>
          </div>
          <p className="text-[#00ff88] text-xs font-mono tracking-wider">TODAY'S REVENUE</p>
        </div>
        
        <div className="border p-6" style={{ backgroundColor: "rgba(178,0,255,0.05)", borderColor: "#b200ff", boxShadow: "0 0 15px rgba(178,0,255,0.15)" }}>
          <div className="flex items-center justify-between mb-2">
            <Receipt size={24} style={{ color: "#b200ff", filter: "drop-shadow(0 0 5px #b200ff)" }} />
            <span className="text-3xl font-black text-white">{sales.length}</span>
          </div>
          <p className="text-[#b200ff] text-xs font-mono tracking-wider">TOTAL SALES</p>
        </div>
        
        <div className="border p-6" style={{ backgroundColor: "rgba(255,215,0,0.05)", borderColor: "#ffd700", boxShadow: "0 0 15px rgba(255,215,0,0.15)" }}>
          <div className="flex items-center justify-between mb-2">
            <TrendingUp size={24} style={{ color: "#ffd700", filter: "drop-shadow(0 0 5px #ffd700)" }} />
            <span className="text-2xl font-black text-white">RWF {sales.reduce((sum, sale) => sum + sale.TotalPrice, 0).toLocaleString()}</span>
          </div>
          <p className="text-[#ffd700] text-xs font-mono tracking-wider">TOTAL REVENUE</p>
        </div>
      </div>

      {/* New Sale Button */}
      <div className="mb-6 flex justify-end">
        <button
          onClick={() => setShowModal(true)}
          className="px-6 py-3 font-bold flex items-center gap-2 transition-all duration-300 hover:scale-105"
          style={{ backgroundColor: "#ff00e6", color: "#000", boxShadow: "0 0 20px #ff00e6" }}
        >
          <Plus size={18} /> NEW SALE
        </button>
      </div>

      {/* Sales Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="w-12 h-12 border-2 border-[#00f3ff] border-t-transparent rounded-full animate-spin" style={{ boxShadow: "0 0 10px #00f3ff" }}></div>
        </div>
      ) : (
        <div className="border overflow-hidden" style={{ borderColor: "#00f3ff", boxShadow: "0 0 20px rgba(0,243,255,0.1)" }}>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead style={{ backgroundColor: "rgba(0,243,255,0.1)" }}>
                <tr>
                  <th className="p-3 text-[#00f3ff] font-mono text-xs tracking-wider">INVOICE</th>
                  <th className="p-3 text-[#00f3ff] font-mono text-xs tracking-wider">DATE</th>
                  <th className="p-3 text-[#00f3ff] font-mono text-xs tracking-wider">CUSTOMER</th>
                  <th className="p-3 text-[#00f3ff] font-mono text-xs tracking-wider">TOTAL</th>
                  <th className="p-3 text-[#00f3ff] font-mono text-xs tracking-wider">RECORDED BY</th>
                  <th className="p-3 text-[#00f3ff] font-mono text-xs tracking-wider">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {sales.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-gray-500 font-mono">NO SALES RECORDED</td>
                  </tr>
                ) : (
                  sales.map((sale, index) => (
                    <tr key={sale._id} className="border-t transition-colors hover:bg-white/5" style={{ borderColor: "rgba(0,243,255,0.2)" }}>
                      <td className="p-3 font-mono text-sm font-bold text-[#00f3ff]">#{(index + 1).toString().padStart(4, '0')}</td>
                      <td className="p-3 font-mono text-sm text-gray-300">{new Date(sale.SaleDate).toLocaleDateString()}</td>
                      <td className="p-3 font-bold text-white">{sale.CustomerName}</td>
                      <td className="p-3 font-mono text-sm text-[#00ff88]">RWF {sale.TotalPrice.toLocaleString()}</td>
                      <td className="p-3 text-gray-400 text-sm">{sale.user_id?.UserName || "-"}</td>
                      <td className="p-3">
                        <button
                          onClick={() => viewSaleDetails(sale._id)}
                          className="px-3 py-1 border text-sm font-mono transition-colors hover:bg-[#00f3ff] hover:text-black"
                          style={{ borderColor: "#00f3ff", color: "#00f3ff" }}
                        >
                          VIEW
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Sale Details Modal */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="border w-full max-w-3xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: "#0a0a0f", borderColor: "#ff00e6", boxShadow: "0 0 30px rgba(255,0,230,0.3)" }}>
            <div className="p-4 flex justify-between items-center sticky top-0" style={{ backgroundColor: "#0a0a0f", borderBottom: "1px solid #ff00e6" }}>
              <div className="flex items-center gap-3">
                <Receipt size={20} style={{ color: "#ff00e6", filter: "drop-shadow(0 0 5px #ff00e6)" }} />
                <h2 className="font-black text-xl" style={{ color: "#ff00e6", textShadow: "0 0 5px #ff00e6" }}>SALE DETAILS</h2>
              </div>
              <button onClick={() => setSelectedSale(null)} className="text-gray-400 hover:text-[#ff00e6]">
                <X size={20} />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="border p-4" style={{ borderColor: "rgba(0,243,255,0.3)" }}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><p className="text-[#00f3ff] text-xs font-mono">INVOICE NUMBER</p><p className="font-mono text-sm text-white">#INV-{selectedSale.sale._id.slice(-6)}</p></div>
                  <div><p className="text-[#00f3ff] text-xs font-mono">DATE</p><p className="font-mono text-sm text-white">{new Date(selectedSale.sale.SaleDate).toLocaleString()}</p></div>
                  <div><p className="text-[#00f3ff] text-xs font-mono">CUSTOMER</p><p className="font-bold text-white">{selectedSale.sale.CustomerName}</p></div>
                  <div><p className="text-[#00f3ff] text-xs font-mono">RECORDED BY</p><p className="text-gray-400">{selectedSale.sale.user_id?.UserName || "System"}</p></div>
                </div>
              </div>
              
              <div>
                <h3 className="font-black mb-3 text-[#00ff88]">ITEMS SOLD</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border" style={{ borderColor: "rgba(0,255,136,0.3)" }}>
                    <thead style={{ backgroundColor: "rgba(0,255,136,0.1)" }}>
                      <tr><th className="p-2 text-xs font-mono text-[#00ff88]">ITEM</th><th className="p-2 text-xs font-mono text-[#00ff88]">QTY</th><th className="p-2 text-xs font-mono text-[#00ff88]">UNIT PRICE</th><th className="p-2 text-xs font-mono text-[#00ff88]">SUBTOTAL</th></tr>
                    </thead>
                    <tbody>
                      {selectedSale.details.map((detail, idx) => (
                        <tr key={idx} className="border-t" style={{ borderColor: "rgba(0,255,136,0.2)" }}>
                          <td className="p-2 text-white">{detail.ItemName}</td>
                          <td className="p-2 font-mono text-gray-300">{detail.QuantitySold}</td>
                          <td className="p-2 font-mono text-gray-300">RWF {detail.UnitPriceAtSale.toLocaleString()}</td>
                          <td className="p-2 font-mono font-bold text-[#00ff88]">RWF {detail.SubTotalPrice.toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot style={{ backgroundColor: "rgba(0,255,136,0.05)" }}>
                      <tr><td colSpan="3" className="p-2 text-right font-black text-white">TOTAL:</td><td className="p-2 font-black text-[#00ff88]">RWF {selectedSale.sale.TotalPrice.toLocaleString()}</td></tr>
                    </tfoot>
                  </table>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button onClick={() => setSelectedSale(null)} className="px-6 py-2 border font-mono transition-colors hover:bg-[#ff00e6] hover:text-black" style={{ borderColor: "#ff00e6", color: "#ff00e6" }}>CLOSE</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Sale Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="border w-full max-w-4xl max-h-[90vh] overflow-y-auto" style={{ backgroundColor: "#0a0a0f", borderColor: "#00ff88", boxShadow: "0 0 30px rgba(0,255,136,0.3)" }}>
            <div className="p-4 flex justify-between items-center sticky top-0" style={{ backgroundColor: "#0a0a0f", borderBottom: "1px solid #00ff88" }}>
              <div className="flex items-center gap-3"><ShoppingCart size={20} style={{ color: "#00ff88" }} /><h2 className="font-black text-xl text-[#00ff88]">NEW SALE</h2></div>
              <button onClick={() => { setShowModal(false); setCart([]); setCustomerName(""); }} className="text-gray-400 hover:text-[#00ff88]"><X size={20} /></button>
            </div>
            
            <div className="p-6 space-y-6">
              <div className="border p-4" style={{ borderColor: "rgba(0,255,136,0.3)" }}>
                <h3 className="font-black mb-4 flex items-center gap-2 text-[#00ff88]"><User size={18} /> CUSTOMER INFO</h3>
                <div><label className="block text-xs font-mono text-[#00ff88] mb-1">CUSTOMER NAME *</label>
                <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="w-full border p-2 outline-none font-mono text-sm" style={{ backgroundColor: "transparent", borderColor: "#00ff88", color: "white" }} placeholder="ENTER CUSTOMER NAME" /></div>
              </div>
              
              <div className="border p-4" style={{ borderColor: "rgba(0,243,255,0.3)" }}>
                <h3 className="font-black mb-4 flex items-center gap-2 text-[#00f3ff]"><Package size={18} /> ADD ITEMS</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2"><label className="block text-xs font-mono text-[#00f3ff] mb-1">SELECT ITEM</label>
                  <select value={selectedItem} onChange={(e) => setSelectedItem(e.target.value)} className="w-full border p-2 outline-none font-mono text-sm" style={{ backgroundColor: "transparent", borderColor: "#00f3ff", color: "white" }}>
                    <option value="" style={{ backgroundColor: "#0a0a0f" }}>CHOOSE ITEM...</option>
                    {items.filter(i => i.Quantity > 0).map(item => (<option key={item._id} value={item._id} style={{ backgroundColor: "#0a0a0f" }}>{item.ItemName} - RWF {item.UnitPrice.toLocaleString()} (STOCK: {item.Quantity})</option>))}
                  </select></div>
                  <div className="flex gap-2"><div className="flex-1"><label className="block text-xs font-mono text-[#00f3ff] mb-1">QUANTITY</label><input type="number" value={quantity} onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} min="1" className="w-full border p-2 outline-none font-mono text-sm" style={{ backgroundColor: "transparent", borderColor: "#00f3ff", color: "white" }} /></div>
                  <button onClick={addToCart} className="mt-6 px-4 font-bold" style={{ backgroundColor: "#00f3ff", color: "#000" }}><PlusIcon size={18} /></button></div>
                </div>
              </div>
              
              <div className="border p-4" style={{ borderColor: "rgba(255,215,0,0.3)" }}>
                <h3 className="font-black mb-4 flex items-center gap-2 text-[#ffd700]"><ShoppingCart size={18} /> CART</h3>
                {cart.length === 0 ? (<div className="text-center py-8 text-gray-500"><ShoppingCart className="mx-auto mb-2" size={48} /><p className="font-mono text-sm">CART EMPTY</p></div>) : (
                  <div className="overflow-x-auto"><table className="w-full text-left"><thead style={{ backgroundColor: "rgba(255,215,0,0.1)" }}><tr><th className="p-2 text-xs font-mono text-[#ffd700]">ITEM</th><th className="p-2 text-xs font-mono text-[#ffd700]">QTY</th><th className="p-2 text-xs font-mono text-[#ffd700]">PRICE</th><th className="p-2 text-xs font-mono text-[#ffd700]">SUBTOTAL</th><th></th></tr></thead>
                  <tbody>{cart.map((item, idx) => (<tr key={idx} className="border-t" style={{ borderColor: "rgba(255,215,0,0.2)" }}><td className="p-2 text-white">{item.ItemName}</td>
                  <td className="p-2"><div className="flex items-center gap-2"><button onClick={() => updateQuantity(idx, item.QuantitySold - 1)} className="p-1 border border-gray-600 hover:border-[#ffd700]"><Minus size={12} /></button><span className="font-mono text-sm w-12 text-center text-white">{item.QuantitySold}</span><button onClick={() => updateQuantity(idx, item.QuantitySold + 1)} className="p-1 border border-gray-600 hover:border-[#ffd700]"><PlusIcon size={12} /></button></div></td>
                  <td className="p-2 font-mono text-gray-300">RWF {item.UnitPrice.toLocaleString()}</td><td className="p-2 font-mono font-bold text-[#ffd700]">RWF {item.SubTotalPrice.toLocaleString()}</td>
                  <td className="p-2"><button onClick={() => removeFromCart(idx)} className="text-red-500 hover:text-red-400"><Trash2 size={16} /></button></td></tr>))}</tbody>
                  <tfoot style={{ backgroundColor: "rgba(255,215,0,0.05)" }}><tr><td colSpan="3" className="p-2 text-right font-black text-white">TOTAL:</td><td className="p-2 font-black text-xl text-[#ffd700]">RWF {totalAmount.toLocaleString()}</td><td></td></tr></tfoot></table></div>)}
              </div>
              
              <div className="flex gap-3">
                <button onClick={handleSubmitSale} disabled={cart.length === 0 || !customerName} className="flex-1 py-3 font-bold disabled:opacity-50" style={{ backgroundColor: "#00ff88", color: "#000", boxShadow: "0 0 15px #00ff88" }}>COMPLETE SALE</button>
                <button onClick={() => { setShowModal(false); setCart([]); setCustomerName(""); }} className="flex-1 border py-3 font-mono transition-colors hover:bg-white/10" style={{ borderColor: "#ff00e6", color: "#ff00e6" }}>CANCEL</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}