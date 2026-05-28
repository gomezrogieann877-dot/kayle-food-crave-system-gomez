import React, { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { ShoppingBag, Lock, Mail, UserPlus, LogIn, ArrowLeft, Phone, MapPin, Eye, EyeOff } from "lucide-react";

export function AuthPage() {
  const { loginIdx, registerIdx, forgotPasswordIdx, showToast, settings } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Active form state ("login" | "register" | "forgot")
  const [formMode, setFormMode] = useState<"login" | "register" | "forgot">("login");

  // Common fields state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Register specific fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    try {
      const resp = await loginIdx(email, password, rememberMe);
      // Redirection logic based on role parameters
      if (resp.user.role === "admin") {
        navigate("/admin");
      } else {
        const redirectParam = searchParams.get("redirect") || "/dashboard";
        navigate(redirectParam);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;

    setLoading(true);
    try {
      await registerIdx(name, email, password, phone, address);
      navigate("/menu");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      await forgotPasswordIdx(email);
      setFormMode("login");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-16 px-6">
      
      {/* Brand Launcher banner */}
      <div className="text-center mb-8">
        <div className="w-14 h-14 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md shadow-orange-500/10">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-black text-gray-950 uppercase tracking-tight">
          {settings?.businessName || "Kayle Food Crave"}
        </h1>
        <p className="text-xs text-gray-400 mt-1">
          {formMode === "login" && "Login to browse stalls & order dishes"}
          {formMode === "register" && "Create an account for quick order checkout"}
          {formMode === "forgot" && "Reset your portal security passphrase"}
        </p>
      </div>

      <div className="bg-white border border-gray-100 shadow-xl rounded-2xl p-6 md:p-8">
        
        {/* ================= LOGIN FORM MODE ================= */}
        {formMode === "login" && (
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-orange-500" />
                Email Address
              </label>
              <input
                required
                type="email"
                placeholder="e.g., customer@kaylefoodcourt.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-55/30 border border-gray-200 focus:border-orange-500 py-3 px-4 text-xs rounded-xl outline-none"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-orange-500" />
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setFormMode("forgot")}
                  className="text-xs font-bold text-orange-500 hover:text-orange-600 cursor-pointer"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your security password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-55/30 border border-gray-200 focus:border-orange-500 py-3 pl-4 pr-11 text-xs rounded-xl outline-none transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 text-xs select-none">
              <label className="flex items-center gap-2 font-medium text-gray-650 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded text-orange-500 cursor-pointer border-gray-300"
                />
                Remember me
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs rounded-xl transition-all shadow-md select-none cursor-pointer flex items-center justify-center gap-1.5"
            >
              <LogIn className="w-4 h-4" />
              {loading ? "Signing in..." : "Sign In to Account"}
            </button>

            {/* Quick Helper Credentials block for checking out */}
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 space-y-2 text-[11px] text-amber-900 leading-normal font-mono select-all">
              <span className="font-extrabold block uppercase tracking-wider text-[10px] text-amber-950">Quick Testing Accounts:</span>
              <div>
                <span className="font-bold">Customer:</span> customer@kaylefoodcourt.com
                <br />
                <span className="font-bold">Passphrase:</span> customer123
              </div>
              <div>
                <span className="font-bold">Admin:</span> admin@kaylefoodcourt.com
                <br />
                <span className="font-bold">Passphrase:</span> admin123
              </div>
            </div>

            <div className="text-center pt-2 text-xs text-gray-500">
              New to our food court?{" "}
              <button
                type="button"
                onClick={() => setFormMode("register")}
                className="font-bold text-orange-500 hover:text-orange-600 cursor-pointer hover:underline"
              >
                Register here
              </button>
            </div>
          </form>
        )}

        {/* ================= REGISTER FORM MODE ================= */}
        {formMode === "register" && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1">
                Full Customer Name
              </label>
              <input
                required
                type="text"
                placeholder="e.g., Juan Dela Cruz"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-55/30 border border-gray-200 focus:border-orange-500 py-3 px-4 text-xs rounded-xl outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Mail className="w-3.5 h-3.5 text-orange-500" />
                Email Address
              </label>
              <input
                required
                type="email"
                placeholder="e.g., mail@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-55/30 border border-gray-200 focus:border-orange-500 py-3 px-4 text-xs rounded-xl outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Lock className="w-3.5 h-3.5 text-orange-500" />
                Create Password
              </label>
              <input
                required
                type="password"
                placeholder="Must be at least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-55/30 border border-gray-200 focus:border-orange-500 py-3 px-4 text-xs rounded-xl outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <Phone className="w-3.5 h-3.5 text-orange-500" />
                Active Mobile Contact (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g., 09171234567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-gray-55/30 border border-gray-200 focus:border-orange-500 py-3 px-4 text-xs rounded-xl outline-none font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-1 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-orange-500" />
                Delivery Location (Optional)
              </label>
              <input
                type="text"
                placeholder="Apt, suite, room, street name"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full bg-gray-55/30 border border-gray-200 focus:border-orange-500 py-3 px-4 text-xs rounded-xl outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs rounded-xl transition-all shadow-md select-none cursor-pointer flex items-center justify-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              {loading ? "Processing..." : "Register Secure Profile"}
            </button>

            <div className="text-center pt-2 text-xs text-gray-500">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => setFormMode("login")}
                className="font-bold text-orange-500 hover:text-orange-600 cursor-pointer hover:underline"
              >
                Sign in
              </button>
            </div>
          </form>
        )}

        {/* ================= FORGOT PASSWORDS MODE ================= */}
        {formMode === "forgot" && (
          <form onSubmit={handleForgotSubmit} className="space-y-5 animate-fade-in text-gray-800">
            <div>
              <label className="block text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                Your Registered Email Address
              </label>
              <input
                required
                type="email"
                placeholder="e.g., customer@pay.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-55/30 border border-gray-200 focus:border-orange-500 py-3 px-4 text-xs rounded-xl outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs rounded-xl transition-all shadow-md select-none cursor-pointer"
            >
              {loading ? "Sending reset..." : "Send Verification Reset link"}
            </button>

            <button
              type="button"
              onClick={() => setFormMode("login")}
              className="w-full py-3 bg-white border border-gray-205 text-gray-600 font-bold text-xs rounded-xl hover:bg-gray-50 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Login
            </button>
          </form>
        )}

      </div>

    </div>
  );
}
