import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { ReceiptModal } from "../components/ReceiptModal";
import { User, Order } from "../types";
import { UserCheck, Clock, CheckCircle2, ShoppingBag, MapPin, Phone, Printer, RefreshCw, XCircle, ChevronRight, Lock } from "lucide-react";

export function Dashboard() {
  const { user, token, settings, fetchOrders, updateOrderStatus, addToCart, updateProfileIdx, showToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active view tab state (orders vs settings profile)
  const [activeTab, setActiveTab] = useState<"orders" | "profile">("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Profile forms
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  // Receipt Modal target
  const [receiptTarget, setReceiptTarget] = useState<Order | null>(null);

  useEffect(() => {
    const tabQuery = searchParams.get("tab");
    if (tabQuery === "profile") {
      setActiveTab("profile");
    } else {
      setActiveTab("orders");
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || "");
      setAddress(user.address || "");
    }
    loadOrders();
  }, [user]);

  const loadOrders = () => {
    if (!token) return;
    setLoading(true);
    fetchOrders()
      .then((data) => {
        // Sort descending
        setOrders(data.reverse());
        setLoading(false);
      })
      .catch((e) => {
        console.error(e);
        setLoading(false);
      });
  };

  // Profile updating handler
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateProfileIdx({
        name,
        phone,
        address,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined,
      });
      setCurrentPassword("");
      setNewPassword("");
    } catch (err) {
      // Toast handles error automatically
    }
  };

  // Reorder meal shortcut replicates items into cart tray
  const handleReorder = (order: Order) => {
    for (const item of order.items) {
      // Find full product or create mock product structure
      const mockProduct = {
        id: item.id,
        name: item.name,
        price: item.price,
        categoryId: 1, // Fallback Category
        isAvailable: true,
        stockQty: 99
      };
      addToCart(mockProduct, item.quantity, item.notes);
    }
    showToast("Reorder items added back into your active tray!", "success");
  };

  const handleCancelOrder = async (orderId: number) => {
    if (confirm("Are you sure you want to cancel this pending order? This will restock the food court dishes.")) {
      try {
        await updateOrderStatus(orderId, "Cancelled");
        loadOrders();
      } catch (e) {
        console.error(e);
      }
    }
  };

  // Helper mapping active tracking steps
  const getStepProgress = (status: string) => {
    const steps = ["Pending", "Confirmed", "Preparing", "Ready for Pickup", "Completed"];
    const currentIdx = steps.indexOf(status);
    if (status === "Cancelled") return -1;
    return currentIdx; // returns 0 to 4
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      
      {/* Visual Workspace Hero */}
      <div className="bg-gradient-to-r from-gray-900 to-slate-800 rounded-3xl p-8 text-white mb-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-md shadow-gray-950/20">
        <div className="space-y-1">
          <h1 className="text-2xl md:text-3xl font-black tracking-tight uppercase">
            Mabuhay, {user?.name || "KFC Patron"}!
          </h1>
          <p className="text-xs text-slate-350">
            {user?.role === "admin" ? "Administrator Master Workspace" : "Customer Order Workspace & Settings Tracker"}
          </p>
        </div>

        <div className="flex bg-white/10 backdrop-blur-sm border border-white/10 p-1 rounded-2xl">
          <button
            onClick={() => {
              setActiveTab("orders");
              setSearchParams({ tab: "orders" });
            }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              activeTab === "orders" ? "bg-white text-gray-900 shadow-sm" : "text-white hover:text-gray-200"
            }`}
          >
            Track Food Orders
          </button>
          <button
            onClick={() => {
              setActiveTab("profile");
              setSearchParams({ tab: "profile" });
            }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all cursor-pointer ${
              activeTab === "profile" ? "bg-white text-gray-900 shadow-sm" : "text-white hover:text-gray-200"
            }`}
          >
            Account Details
          </button>
        </div>
      </div>

      {/* Primary Panels switcher */}
      {activeTab === "orders" ? (
        <div className="space-y-8">
          
          <div className="flex justify-between items-baseline mb-4">
            <h2 className="text-xl font-black text-gray-950">Active & Historic Meals</h2>
            <button
              onClick={loadOrders}
              className="p-2 text-gray-400 hover:text-orange-500 hover:bg-gray-50 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
            >
              <RefreshCw className="w-4 h-4" />
              Sync Orders
            </button>
          </div>

          {loading ? (
            <div className="space-y-6">
              {[...Array(3)].map((_, idx) => (
                <div key={idx} className="bg-white rounded-2xl h-48 border border-gray-100 animate-pulse" />
              ))}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gray-100 rounded-3xl max-w-md mx-auto">
              <div className="w-12 h-12 bg-orange-50 text-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-gray-800">No Food Orders Trailed</h3>
              <p className="text-xs text-gray-400 mt-1">
                You haven't placed any food court orders yet in this account profile.
              </p>
              <Link
                to="/menu"
                className="mt-6 inline-block px-5 py-2.5 bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
              >
                Browse Menu Cards
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map((ord) => {
                const currentProgressIdx = getStepProgress(ord.status);
                
                return (
                  <div
                    key={ord.id}
                    className="bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden hover:shadow-md transition-all flex flex-col md:flex-row"
                  >
                    
                    {/* Left details grid */}
                    <div className="flex-1 p-6 space-y-4">
                      
                      {/* Meta header parameters */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-50 pb-3 text-xs text-gray-500">
                        <div className="space-y-0.5">
                          <span className="font-mono text-gray-400">Order Ref:</span>
                          <strong className="text-gray-900 font-bold block">{ord.orderCode}</strong>
                        </div>
                        <div className="space-y-0.5 md:text-right">
                          <span className="block">{new Date(ord.createdAt).toLocaleString()}</span>
                          <span className="inline-block px-2 py-0.5 bg-slate-100 text-slate-700 font-extrabold rounded">
                            {ord.paymentMethod}
                          </span>
                        </div>
                      </div>

                      {/* Items breakdown layout */}
                      <div className="space-y-4">
                        {ord.items.map((item) => (
                          <div key={item.id} className="flex items-center gap-3 text-xs text-gray-800 font-medium">
                            {item.imageUrl && (
                              <img
                                src={item.imageUrl}
                                alt={item.name}
                                className="w-12 h-12 object-cover rounded-xl border border-gray-150 shrink-0 shadow-sm"
                              />
                            )}
                            <div className="flex-1">
                              <div>
                                {item.quantity}x <span className="font-bold text-gray-900">{item.name}</span>
                              </div>
                              {item.notes && (
                                <div className="text-[10px] text-gray-400 italic mt-0.5">
                                  * Note: "{item.notes}"
                                </div>
                              )}
                            </div>
                            <span className="font-mono font-bold shrink-0">₱{(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Totals panel list */}
                      <div className="flex justify-between items-baseline border-t border-gray-50 pt-3 text-xs">
                        <span className="text-gray-400 font-bold">Portions checkout totals:</span>
                        <span className="text-base font-black text-orange-600">
                          ₱{ord.totalAmount.toFixed(2)}
                        </span>
                      </div>

                    </div>

                    {/* Right tracking layout details */}
                    <div className="w-full md:w-80 bg-slate-50 border-t md:border-t-0 md:border-l border-gray-100 p-6 flex flex-col justify-between">
                      
                      {/* Tracking visual layout steps list */}
                      <div>
                        <span className="text-[10px] uppercase font-bla text-slate-400 tracking-wider block mb-3">
                          Live Preparation Status
                        </span>

                        {ord.status === "Cancelled" ? (
                          <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-800 text-xs font-bold animate-fade-in mb-3">
                            <XCircle className="w-5 h-5 text-rose-600 shrink-0" />
                            Order Cancelled (Dishes refunded)
                          </div>
                        ) : (
                          // Progress tracking bars
                          <div className="space-y-3 mb-4">
                            
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-gray-700">Progress Tracing</span>
                              <span className="font-black text-orange-600 uppercase tracking-wide text-[11px]">
                                {ord.status}
                              </span>
                            </div>

                            {/* Bar charts blocks representation */}
                            <div className="grid grid-cols-5 gap-1.5 h-2">
                              {[...Array(5)].map((_, i) => (
                                <div
                                  key={i}
                                  className={`rounded-full transition-all ${
                                    i <= currentProgressIdx
                                      ? "bg-amber-500 animate-pulse"
                                      : "bg-gray-200"
                                  }`}
                                />
                              ))}
                            </div>

                            {/* Brief tracking text helper based on active index */}
                            <p className="text-[10px] text-gray-500 leading-normal">
                              {currentProgressIdx === 0 && "Cashier reviewing GCash references."}
                              {currentProgressIdx === 1 && "Payment confirmed. Meal queued."}
                              {currentProgressIdx === 2 && "Chef is currently preparing your sizzling dishes."}
                              {currentProgressIdx === 3 && "Plate is cooked! Grab it from the counter."}
                              {currentProgressIdx === 4 && "Dishes picked up. Hope you loved your meal!"}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Bottom action controls */}
                      <div className="flex gap-2 mt-4 pt-4 border-t border-gray-150">
                        {ord.status === "Pending" && (
                          <button
                            onClick={() => handleCancelOrder(ord.id)}
                            className="flex-1 py-2 px-3 bg-white border border-rose-200 hover:bg-rose-50 text-rose-600 font-bold rounded-xl text-xs transition-colors cursor-pointer"
                          >
                            Cancel Tray
                          </button>
                        )}
                        <button
                          onClick={() => setReceiptTarget(ord)}
                          className="flex-1 py-2 px-3 bg-white border border-gray-200 hover:bg-gray-100 text-gray-700 font-bold rounded-xl text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 select-none"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Receipt
                        </button>
                        <button
                          onClick={() => handleReorder(ord)}
                          className="p-2 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all cursor-pointer"
                          title="Reorder this meal tray"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>
          )}

        </div>
      ) : (
        // Settings Profile Workspace Form layout
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          <form onSubmit={handleUpdateProfile} className="lg:col-span-8 bg-white p-6 border border-gray-100 rounded-2xl shadow-sm space-y-6">
            <h2 className="text-lg font-bold text-gray-900 border-b border-gray-50 pb-3">
              Revise Account Settings
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Full Name
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-gray-50/50 border border-gray-200 focus:border-orange-500 py-3 px-4 text-sm rounded-xl outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Registered Email Address (Locked)
                </label>
                <input
                  disabled
                  type="email"
                  value={user?.email || ""}
                  className="w-full bg-gray-100 border border-gray-200 py-3 px-4 text-sm rounded-xl outline-none cursor-not-allowed text-gray-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Mobile Contact Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., 0917-000-0000"
                  className="w-full bg-gray-50/50 border border-gray-200 focus:border-orange-500 py-3 px-4 text-sm rounded-xl outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Delivery Destination
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Street and unit numbers"
                  className="w-full bg-gray-50/50 border border-gray-200 focus:border-orange-500 py-3 px-4 text-sm rounded-xl outline-none transition-all"
                />
              </div>
            </div>

            {/* Change passwords subsection */}
            <div className="pt-6 border-t border-gray-100 space-y-4">
              <h3 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
                <Lock className="w-4 h-4 text-orange-500" />
                Change Password Parameters (Optional)
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Current Password
                  </label>
                  <input
                    type="password"
                    placeholder="Enter current password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full bg-gray-50/50 border border-gray-200 focus:border-orange-500 py-3 px-4 text-sm rounded-xl outline-none transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    New Password
                  </label>
                  <input
                    type="password"
                    placeholder="Enter new robust password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-gray-50/50 border border-gray-200 focus:border-orange-500 py-3 px-4 text-sm rounded-xl outline-none transition-all"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-4 px-6 py-3 bg-gray-950 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer hover:bg-orange-500 transition-all select-none"
            >
              Save Profile Changes
            </button>
          </form>

          {/* Right helper summary info */}
          <div className="lg:col-span-4 bg-orange-50/15 border border-orange-100 rounded-2xl p-6 space-y-4">
            <h3 className="font-bold text-orange-950 text-sm">Workspace Guidelines</h3>
            <p className="text-xs text-orange-850 leading-relaxed">
              We conform strictly to the Philippine Data Privacy Act. Your numbers and locations are visible exclusively to authorized food court administrators.
            </p>
            <div className="text-xs text-orange-850 space-y-1">
              <span className="font-bold block">Terminal Center Hour Slot:</span>
              <p>Mondays - Sundays: 10AM - 10PM</p>
            </div>
          </div>

        </div>
      )}

      {/* --- RECEIPT INVOICES WINDOW PRINT MODE --- */}
      {receiptTarget && (
        <ReceiptModal
          order={receiptTarget}
          settings={settings}
          onClose={() => setReceiptTarget(null)}
        />
      )}

    </div>
  );
}
