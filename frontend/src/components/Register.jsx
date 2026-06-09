import { useState } from "react";
import api from "../api";
import { User, Lock, ShoppingCart, ArrowRight, Eye, EyeOff, CheckCircle, XCircle } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    UserName: "",
    Password: "",
    ConfirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 4) strength++;
    if (password.length >= 6) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return Math.min(strength, 4);
  };

  const handlePasswordChange = (e) => {
    const newPassword = e.target.value;
    setForm({ ...form, Password: newPassword });
    setPasswordStrength(checkPasswordStrength(newPassword));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (form.UserName.length < 3) {
      setError("Username must be at least 3 characters long");
      setLoading(false);
      return;
    }

    if (form.Password.length < 4) {
      setError("Password must be at least 4 characters long");
      setLoading(false);
      return;
    }

    if (form.Password !== form.ConfirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    try {
      await api.post("/auth/register", {
        UserName: form.UserName,
        Password: form.Password
      });

      alert("Account created successfully! Please login.");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.msg || "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStrengthColor = () => {
    const colors = ['#ff00e6', '#ffd700', '#00f3ff', '#00ff88'];
    return colors[passwordStrength - 1] || '#ff00e6';
  };

  const getStrengthText = () => {
    const texts = ['WEAK', 'FAIR', 'GOOD', 'STRONG'];
    return texts[passwordStrength - 1] || 'VERY WEAK';
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] cyber-grid relative overflow-hidden">
      {/* Neon Glow Effects */}
      <div className="absolute top-20 left-20 w-96 h-96 bg-[#00f3ff] rounded-full blur-[100px] opacity-10 animate-pulse"></div>
      <div className="absolute bottom-20 right-20 w-96 h-96 bg-[#ff00e6] rounded-full blur-[100px] opacity-10 animate-pulse"></div>
      
      <div className="relative w-full max-w-md px-4 z-10">
        <div className="border-2 border-[#00ff88] bg-[#0a0a0f]/90 backdrop-blur-md p-8 shadow-[0_0_30px_rgba(0,255,136,0.3)]">
          
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 border-2 border-[#00f3ff] rounded-full mb-4 shadow-[0_0_20px_rgba(0,243,255,0.5)]">
              <ShoppingCart className="text-[#00f3ff]" size={40} />
            </div>
            <h1 className="text-4xl font-black tracking-wider text-[#00ff88]" style={{ textShadow: "0 0 10px #00ff88" }}>REGISTER</h1>
            <p className="text-[#00f3ff] mt-2 text-xs tracking-widest font-mono">CREATE NEW ACCOUNT</p>
            <div className="w-20 h-[2px] bg-gradient-to-r from-[#00f3ff] to-[#ff00e6] mx-auto mt-4"></div>
          </div>

          {error && (
            <div className="border-l-4 border-[#ff00e6] bg-[#ff00e6]/10 p-3 mb-6">
              <p className="text-[#ff00e6] text-sm font-mono">{error}</p>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className="block text-[#00ff88] text-xs mb-2 tracking-wider font-mono">USERNAME</label>
              <div className="flex items-center border border-[#00ff88] bg-transparent hover:border-[#00f3ff] transition-colors">
                <User size={18} className="ml-3 text-[#00ff88]" />
                <input
                  type="text"
                  placeholder="MIN. 3 CHARACTERS"
                  className="w-full p-3 outline-none bg-transparent text-white font-mono text-sm"
                  value={form.UserName}
                  onChange={(e) => setForm({ ...form, UserName: e.target.value })}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[#00ff88] text-xs mb-2 tracking-wider font-mono">PASSWORD</label>
              <div className="flex items-center border border-[#00ff88] bg-transparent hover:border-[#00f3ff] transition-colors">
                <Lock size={18} className="ml-3 text-[#00ff88]" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="MIN. 4 CHARACTERS"
                  className="w-full p-3 outline-none bg-transparent text-white font-mono text-sm"
                  value={form.Password}
                  onChange={handlePasswordChange}
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="mr-3 text-[#00ff88]">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.Password.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <div
                        key={level}
                        className="h-1 flex-1 transition-all duration-300"
                        style={{
                          backgroundColor: level <= passwordStrength ? getStrengthColor() : '#333',
                          boxShadow: level <= passwordStrength ? `0 0 5px ${getStrengthColor()}` : 'none'
                        }}
                      />
                    ))}
                  </div>
                  <p className="text-xs font-mono mt-1" style={{ color: getStrengthColor() }}>
                    STRENGTH: {getStrengthText()}
                  </p>
                </div>
              )}
            </div>

            <div>
              <label className="block text-[#00ff88] text-xs mb-2 tracking-wider font-mono">CONFIRM PASSWORD</label>
              <div className="flex items-center border border-[#00ff88] bg-transparent hover:border-[#00f3ff] transition-colors">
                <Lock size={18} className="ml-3 text-[#00ff88]" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  className="w-full p-3 outline-none bg-transparent text-white font-mono text-sm"
                  value={form.ConfirmPassword}
                  onChange={(e) => setForm({ ...form, ConfirmPassword: e.target.value })}
                  required
                />
                <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="mr-3 text-[#00ff88]">
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {form.ConfirmPassword && (
                <p className={`text-xs font-mono mt-1 flex items-center gap-1 ${form.Password === form.ConfirmPassword ? 'text-[#00ff88]' : 'text-[#ff00e6]'}`}>
                  {form.Password === form.ConfirmPassword ? (
                    <><CheckCircle size={12} /> PASSWORDS MATCH</>
                  ) : (
                    <><XCircle size={12} /> PASSWORDS DO NOT MATCH</>
                  )}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="relative w-full bg-gradient-to-r from-[#00ff88] to-[#00f3ff] text-black font-bold py-3 tracking-wider overflow-hidden group disabled:opacity-50 mt-6"
            >
              <span className="relative z-10 flex items-center justify-center gap-2">
                {loading ? "CREATING..." : "REGISTER"}
                <ArrowRight size={18} />
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -translate-x-full group-hover:translate-x-full transition-transform duration-500"></div>
            </button>
          </form>

          <p className="text-center text-gray-500 mt-6 text-sm font-mono">
            <span className="text-[#00f3ff]">⟁</span> HAVE AN ACCOUNT?{" "}
            <Link className="text-[#00ff88] hover:text-[#00f3ff] transition-colors" to="/">
              LOGIN
            </Link> <span className="text-[#00f3ff]">⟁</span>
          </p>

          <div className="mt-6 pt-4 border-t border-[#00ff88]/30">
            <p className="text-[#00f3ff]/60 text-xs text-center font-mono">
              [ DEMO: admin / admin123 ]
            </p>
          </div>
        </div>
        
        <p className="text-center text-[#00ff88]/40 text-xs mt-4 font-mono">
          &lt; SECURE REGISTRATION // ENCRYPTED /&gt;
        </p>
      </div>
    </div>
  );
}