import { useState } from "react";
import api from "../api";
import { User, Lock, ShoppingCart, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ UserName: "", Password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/auth/login", {
        UserName: form.UserName,
        Password: form.Password
      });
      localStorage.setItem("user", JSON.stringify(response.data.user));
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.msg || "Invalid username or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] cyber-grid relative overflow-hidden">
      {/* Neon Glow Effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-[#00f3ff] rounded-full blur-[100px] opacity-10 animate-pulse"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-[#ff00e6] rounded-full blur-[100px] opacity-10 animate-pulse"></div>
      
      <div className="relative w-full max-w-md px-4 z-10">
        <div className="border-2 border-[#00f3ff] bg-[#0a0a0f]/90 backdrop-blur-md p-8 shadow-[0_0_30px_rgba(0,243,255,0.3)]">
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 border-2 border-[#ff00e6] rounded-full mb-4 shadow-[0_0_20px_rgba(255,0,230,0.5)]">
              <ShoppingCart className="text-[#ff00e6]" size={40} />
            </div>
            <h1 className="text-5xl font-black tracking-wider text-[#00f3ff] neon-text">SRMS</h1>
            <p className="text-[#00ff88] mt-2 text-xs tracking-widest">SALES RECORDS MANAGEMENT SYSTEM</p>
            <div className="w-20 h-[2px] bg-gradient-to-r from-[#00f3ff] to-[#ff00e6] mx-auto mt-4"></div>
          </div>

          {error && (
            <div className="border-l-4 border-[#ff00e6] bg-[#ff00e6]/10 p-3 mb-6">
              <p className="text-[#ff00e6] text-sm font-mono">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-[#00f3ff] text-xs mb-2 tracking-wider">USERNAME</label>
              <div className="flex items-center border border-[#00f3ff] bg-transparent hover:border-[#ff00e6] transition-colors">
                <User size={18} className="ml-3 text-[#00f3ff]" />
                <input
                  type="text"
                  className="w-full p-3 outline-none bg-transparent text-white font-mono"
                  value={form.UserName}
                  onChange={(e) => setForm({ ...form, UserName: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[#00f3ff] text-xs mb-2 tracking-wider">PASSWORD</label>
              <div className="flex items-center border border-[#00f3ff] bg-transparent hover:border-[#ff00e6] transition-colors">
                <Lock size={18} className="ml-3 text-[#00f3ff]" />
                <input
                  type={showPassword ? "text" : "password"}
                  className="w-full p-3 outline-none bg-transparent text-white font-mono"
                  value={form.Password}
                  onChange={(e) => setForm({ ...form, Password: e.target.value })}
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="mr-3 text-[#00f3ff]">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="relative w-full bg-gradient-to-r from-[#00f3ff] to-[#b200ff] text-black font-bold py-3 tracking-wider overflow-hidden group disabled:opacity-50"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? "ACCESSING..." : "LOGIN"}
                <ArrowRight size={18} />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
            </button>
          </form>

          <p className="text-center text-gray-500 mt-6 text-sm font-mono">
            <span className="text-[#00ff88]">⟁</span> NO ACCOUNT?{" "}
            <Link className="text-[#00f3ff] hover:text-[#ff00e6] transition-colors" to="/register">
              REGISTER
            </Link> <span className="text-[#00ff88]">⟁</span>
          </p>

          <div className="mt-6 pt-4 border-t border-[#00f3ff]/30">
            <p className="text-[#00ff88]/60 text-xs text-center font-mono">
              [ DEMO: admin / admin123 ]
            </p>
          </div>
        </div>
        
        <p className="text-center text-[#00f3ff]/40 text-xs mt-4 font-mono">
          &lt; SECURE CONNECTION ESTABLISHED /&gt;
        </p>
      </div>
    </div>
  );
}