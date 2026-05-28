import React, { useState, useEffect, ReactNode } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation, Navigate } from "react-router-dom";
import { AppProvider, useApp } from "./context/AppContext";
import { Toast } from "./components/Toast";

// Pages
import { LandingPage } from "./pages/LandingPage";
import { MenuPage } from "./pages/MenuPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { Dashboard } from "./pages/Dashboard";
import { AdminDashboard } from "./pages/AdminDashboard";
import { AuthPage } from "./pages/AuthPage";

// Icons
import {
  ShoppingBag,
  User,
  LogOut,
  Bell,
  Trash2,
  X,
  CreditCard,
  ChefHat,
  ChevronDown,
  Menu,
  Sliders
} from "lucide-react";

// --- CUSTOM ROUTE PROTECTORS ---
function ProtectedRoute({ children, role }: { children: ReactNode; role?: "customer" | "admin" }) {
  const { user, token } = useApp();
  const location = useLocation();

  if (!token) {
    return <Navigate to={`/auth?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (role && user?.role !== role) {
    // If Admin attempts to browse or regular customer tries to enter admin area
    return <Navigate to={user?.role === "admin" ? "/admin" : "/dashboard"} replace />;
  }

  return <>{children}</>;
}

function MainLayout() {
  const {
    user,
    cart,
    notifications,
    unreadCount,
    logoutIdx,
    removeFromCart,
    getCartTotal,
    markNotificationRead,
    settings,
    showToast
  } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  // Drawers and dropdown controls
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  const { subtotal, total } = getCartTotal();

  // Close overlays on navigation
  useEffect(() => {
    setMobileMenuOpen(false);
    setTrayOpen(false);
    setNotifDropdownOpen(false);
    setProfileDropdownOpen(false);
  }, [location]);

  return (
    <div className="min-h-screen bg-slate-50/20 text-slate-800 font-sans flex flex-col justify-between">
      
      {/* 1. GLASSMORPHIC STICKY NAVBAR */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-gray-100/80 shadow-sm transition-all select-none">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Logo Brand */}
          <Link to="/" className="flex items-center gap-3 group shrink-0">
            {settings?.logoUrl ? (
              <img
                src={settings.logoUrl}
                alt="Logo"
                className="w-10 h-10 object-cover rounded-xl shadow-sm border border-gray-100 group-hover:scale-105 transition-transform"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="p-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-xl shadow-md shadow-orange-500/10 group-hover:rotate-6 transition-transform">
                <ShoppingBag className="w-5 h-5" />
              </div>
            )}
            <span className="font-extrabold text-base md:text-lg tracking-tight uppercase text-gray-950">
              KAYLE<span className="text-orange-500 font-black">FOODCRAVE</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`text-xs uppercase font-extrabold tracking-wider transition-colors hover:text-orange-500 ${
                location.pathname === "/" ? "text-orange-500" : "text-gray-500"
              }`}
            >
              Home Slider
            </Link>
            <Link
              to="/menu"
              className={`text-xs uppercase font-extrabold tracking-wider transition-colors hover:text-orange-500 ${
                location.pathname === "/menu" ? "text-orange-500" : "text-gray-500"
              }`}
            >
              Specialty Menu
            </Link>
            {user?.role === "admin" && (
              <Link
                to="/admin"
                className={`text-xs uppercase font-extrabold tracking-wider transition-colors hover:text-orange-500 text-amber-600 flex items-center gap-1`}
              >
                <Sliders className="w-4 h-4" />
                Admin Dashboard
              </Link>
            )}
            {user?.role === "customer" && (
              <Link
                to="/dashboard"
                className={`text-xs uppercase font-extrabold tracking-wider transition-colors hover:text-orange-500 ${
                  location.pathname === "/dashboard" ? "text-orange-500" : "text-gray-500"
                }`}
              >
                My Tracker
              </Link>
            )}
          </nav>

          {/* Right Controls Actions */}
          <div className="flex items-center gap-4">
            
            {/* Notification Dropdown Container */}
            {user && user.role !== "admin" && (
              <div className="relative">
                <button
                  id="notifications-toggle"
                  onClick={() => {
                    setNotifDropdownOpen(!notifDropdownOpen);
                    setTrayOpen(false);
                    setProfileDropdownOpen(false);
                  }}
                  className="p-2 text-gray-550 hover:bg-gray-50 rounded-xl transition-all cursor-pointer relative"
                >
                  <Bell className="w-5 h-5 text-gray-700" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-rose-600 border-2 border-white rounded-full animate-bounce" />
                  )}
                </button>

                {notifDropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-80 bg-white border border-gray-100 shadow-xl rounded-2xl p-4 z-50 text-xs text-gray-800 max-h-80 overflow-y-auto divide-y divide-gray-50 animate-fade-in">
                    <h4 className="font-extrabold text-gray-900 pb-2 flex justify-between">
                      <span>Order tracking notifications</span>
                      <span className="text-[10px] text-orange-500">{unreadCount} unread</span>
                    </h4>
                    
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-gray-400">No active tracking notifications.</p>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`py-2.5 flex flex-col gap-0.5 cursor-pointer hover:bg-gray-50/50 transition-colors ${
                            !n.isRead ? "font-bold text-gray-950 bg-amber-50/10" : ""
                          }`}
                        >
                          <span className="text-[11px] block">{n.title}</span>
                          <p className="text-[10px] text-gray-400 font-normal leading-normal">{n.message}</p>
                          <span className="text-[9px] text-gray-400 font-normal">
                            {new Date(n.createdAt).toLocaleTimeString()}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Shopping cart tray trigger */}
            {(!user || user.role !== "admin") && (
              <button
                id="cart-tray-toggle"
                onClick={() => {
                  setTrayOpen(true);
                  setNotifDropdownOpen(false);
                  setProfileDropdownOpen(false);
                }}
                className="p-2 bg-orange-50 hover:bg-orange-100 border border-orange-100 font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer group"
              >
                <ChefHat className="w-5 h-5 text-orange-600 group-hover:rotate-12 transition-transform" />
                <span className="text-xs text-orange-700 font-bold tracking-tight">
                  Tray ({cart.reduce((s, i) => s + i.quantity, 0)})
                </span>
              </button>
            )}

            {/* Authenticated user profile selectors */}
            {user ? (
              <div className="relative">
                <button
                  id="profile-toggle"
                  onClick={() => {
                    setProfileDropdownOpen(!profileDropdownOpen);
                    setTrayOpen(false);
                    setNotifDropdownOpen(false);
                  }}
                  className="p-1 px-3 bg-gray-50 hover:bg-gray-100 border border-gray-150 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <div className="w-7 h-7 bg-orange-500 text-white rounded-lg flex items-center justify-center text-xs font-black">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
                </button>

                {profileDropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-48 bg-white border border-gray-100 shadow-xl rounded-2xl p-2.5 z-50 text-xs divide-y divide-gray-50 flex flex-col text-gray-800 animate-slide-up">
                    <div className="px-3 py-1.5">
                      <span className="font-extrabold block text-gray-900 leading-none">{user.name}</span>
                      <span className="text-[10px] text-gray-400 block mt-1 truncate">{user.email}</span>
                    </div>

                    <div className="py-1 flex flex-col">
                      {user.role === "admin" ? (
                        <Link to="/admin" className="w-full text-left py-2 px-3 hover:bg-gray-50 hover:text-orange-500 font-bold text-gray-600 rounded-lg">
                          Admin Panel
                        </Link>
                      ) : (
                        <Link to="/dashboard" className="w-full text-left py-2 px-3 hover:bg-gray-50 hover:text-orange-500 font-bold text-gray-600 rounded-lg">
                          My Orders Tracking
                        </Link>
                      )}
                      <Link to="/dashboard?tab=profile" className="w-full text-left py-2 px-3 hover:bg-gray-50 hover:text-orange-500 font-bold text-gray-600 rounded-lg">
                        Account Settings
                      </Link>
                    </div>

                    <button
                      id="navbar-logout"
                      onClick={() => {
                        logoutIdx();
                        navigate("/");
                      }}
                      className="w-full text-left py-2 px-3 hover:bg-rose-50 hover:text-rose-600 text-rose-500 font-extrabold rounded-lg pt-1.5 mt-1 flex items-center gap-1 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="px-5 py-2.5 bg-gray-900 hover:bg-orange-500 text-white font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer select-none"
              >
                Sign In
              </Link>
            )}

            {/* Mobile menu grid */}
            <button
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              className="p-2 text-gray-500 hover:bg-gray-50 rounded-xl md:hidden cursor-pointer shrink-0"
            >
              <Menu className="w-6 h-6" />
            </button>

          </div>
        </div>

        {/* Mobile menu expanded options */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-gray-100 p-4 bg-white flex flex-col gap-3 font-semibold text-xs divide-y divide-gray-50 animate-fade-in select-none">
            <Link to="/" className="py-2.5 hover:text-orange-500">
              Home Slider
            </Link>
            <Link to="/menu" className="py-2.5 hover:text-orange-500 pt-1">
              Catalogs Specialty Menu
            </Link>
            {user?.role === "admin" && (
              <Link to="/admin" className="py-2.5 hover:text-orange-500 text-amber-600 pt-1">
                Admin Panel System
              </Link>
            )}
            {user?.role === "customer" && (
              <Link to="/dashboard" className="py-2.5 hover:text-orange-500 pt-1">
                Order Tracking history
              </Link>
            )}
          </nav>
        )}
      </header>

      {/* 2. CHAT DRAWING SHOPPING TRAY PANEL OVERLAYS */}
      {trayOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-gray-900/60 backdrop-blur-sm animate-fade-in">
          
          {/* Drawer backdrop dismisser clicker */}
          <div className="flex-1 cursor-pointer" onClick={() => setTrayOpen(false)} />

          <div className="w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl relative animate-slide-left p-6">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="font-extrabold text-lg text-gray-950 flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-orange-500" />
                Diner's Food Tray
              </h3>
              <button
                onClick={() => setTrayOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors"
                id="close-tray"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Drawer Items content */}
            <div className="flex-1 overflow-y-auto py-5 pr-1 divide-y divide-gray-50">
              {cart.length === 0 ? (
                <div className="text-center py-20 text-gray-400 space-y-3">
                  <ShoppingBag className="w-12 h-12 mx-auto text-gray-300" />
                  <p className="font-semibold text-xs text-gray-500">Your shopping tray is completely empty</p>
                  <button
                    onClick={() => {
                      setTrayOpen(false);
                      navigate("/menu");
                    }}
                    className="mt-3 text-xs text-orange-500 hover:underline font-bold cursor-pointer"
                  >
                    Stall Directory Catalogs &rarr;
                  </button>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.productId} className="py-4 flex gap-4 items-start select-none">
                    <img
                      src={item.product.imageUrl}
                      alt={item.product.name}
                      className="w-12 h-12 object-cover rounded-xl border border-gray-100 shadow-sm"
                    />
                    <div className="flex-1 text-xs space-y-1">
                      <h4 className="font-black text-gray-900 max-w-[200px] truncate">{item.product.name}</h4>
                      <p className="text-orange-500 font-bold font-mono">₱{(item.product.price * item.quantity).toFixed(2)}</p>
                      
                      {/* Remarks */}
                      {item.notes && (
                        <p className="text-[10px] text-gray-400 italic pl-1 border-l-2 border-orange-500/50">
                          备注: "{item.notes}"
                        </p>
                      )}

                      {/* Portions adjustments clickers */}
                      <div className="flex gap-4 pt-1 items-center justify-between">
                        <span className="text-gray-400">Total portions:</span>
                        <div className="flex items-center gap-2.5 bg-gray-100 px-2 py-1 rounded-lg">
                          <button
                            onClick={() => removeFromCart(item.productId)}
                            className="p-1 hover:text-rose-600 cursor-pointer"
                            title="Remove completely"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Calculations and quick buttons */}
            {cart.length > 0 && (
              <div className="border-t border-gray-100 pt-4 space-y-4">
                <div className="flex justify-between items-baseline text-sm">
                  <span className="text-gray-400 font-bold">Estimated Items Subtotal:</span>
                  <strong className="text-lg font-black text-orange-600 font-mono">
                    ₱{subtotal.toFixed(2)}
                  </strong>
                </div>

                <div className="space-y-2">
                  <Link
                    to="/checkout"
                    onClick={() => setTrayOpen(false)}
                    className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white font-black text-xs uppercase tracking-wider text-center block rounded-xl transition-all shadow-md cursor-pointer select-none"
                    id="checkout-redirect"
                  >
                    Proceed to secure checkout
                  </Link>
                  <button
                    onClick={() => {
                      if (confirm("Are you sure you want to clear your current selection of meals?")) {
                        removeFromCart(0); // clear all helper trigger
                        showToast("Shopping tray cleared successfully", "info");
                        setTrayOpen(false);
                      }
                    }}
                    className="w-full text-center text-xs text-gray-400 hover:text-gray-600 hover:underline cursor-pointer"
                  >
                    Reset shopping tray contents
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>
      )}

      {/* Main Pages router slot wrapper */}
      <main className="flex-1 bg-gray-50/20">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/menu" element={<MenuPage />} />
          <Route path="/auth" element={<AuthPage />} />

          {/* Customer Portal Protected routes */}
          <Route
            path="/checkout"
            element={
              <ProtectedRoute role="customer">
                <CheckoutPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute role="customer">
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Administrator Workspace portal */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute role="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Full fallback redirector */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {/* Global alert toaster layout overlay container */}
      <Toast />

    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <MainLayout />
      </AppProvider>
    </BrowserRouter>
  );
}
