import React, { useState, useEffect } from "react";
import { useApp } from "../context/AppContext";
import { ReceiptModal } from "../components/ReceiptModal";
import { Order, Category, Product, User, Payment } from "../types";
import {
  BarChart3,
  TrendingUp,
  Boxes,
  ClipboardList,
  UserX,
  Sliders,
  Sparkles,
  Search,
  Plus,
  Edit2,
  Trash2,
  FileSpreadsheet,
  FileText,
  Check,
  X,
  CreditCard,
  AlertTriangle,
  RotateCw, RefreshCcw, Eye
} from "lucide-react";

export function AdminDashboard() {
  const { token, settings, updateSettings, showToast } = useApp();

  // Active workspace subsection
  const [activeTab, setActiveTab] = useState<"analytics" | "orders" | "products" | "categories" | "payments" | "users" | "settings">("analytics");

  // Collections state
  const [orders, setOrders] = useState<Order[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Search/Filters controllers
  const [orderFilter, setOrderFilter] = useState<string>("All");
  const [productSearch, setProductSearch] = useState<string>("");
  const [userSearch, setUserSearch] = useState<string>("");

  // Category Edit Modals forms
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catImg, setCatImg] = useState("");

  // Product Edit Modals forms
  const [prodModalOpen, setProdModalOpen] = useState(false);
  const [editingProd, setEditingProd] = useState<Product | null>(null);
  const [prodName, setProdName] = useState("");
  const [prodCatId, setProdCatId] = useState("");
  const [prodDesc, setProdDesc] = useState("");
  const [prodPrice, setProdPrice] = useState("");
  const [prodStock, setProdStock] = useState("");
  const [prodImage, setProdImage] = useState("");
  const [prodAvailable, setProdAvailable] = useState(true);

  // Settings form state
  const [storeName, setStoreName] = useState("");
  const [storeAddress, setStoreAddress] = useState("");
  const [storePhone, setStorePhone] = useState("");
  const [storeDeliveryFee, setStoreDeliveryFee] = useState("");
  const [storeGcash, setStoreGcash] = useState("");
  const [storeMaya, setStoreMaya] = useState("");

  // Selected Order for Receipt modal
  const [selectedReceipt, setSelectedReceipt] = useState<Order | null>(null);

  // Expanded proof target
  const [proofViewingUrl, setProofViewingUrl] = useState<string | null>(null);

  useEffect(() => {
    loadAllAdminData();
  }, [activeTab]);

  useEffect(() => {
    if (settings) {
      setStoreName(settings.businessName);
      setStoreAddress(settings.address);
      setStorePhone(settings.phone);
      setStoreDeliveryFee(String(settings.deliveryFee));
      setStoreGcash(settings.gcashQr);
      setStoreMaya(settings.mayaQr);
    }
  }, [settings]);

  const loadAllAdminData = async () => {
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [catsRes, prodsRes, ordsRes, paysRes, usersRes, reportsRes] = await Promise.all([
        fetch("/api/categories"),
        fetch("/api/products"),
        fetch("/api/orders", { headers }),
        fetch("/api/payments", { headers }),
        fetch(`/api/auth/users${userSearch ? `?search=${encodeURIComponent(userSearch)}` : ""}`, { headers }),
        fetch("/api/reports/sales-summary", { headers })
      ]);

      const [cats, prods, ords, pays, ulist, reports] = await Promise.all([
        catsRes.json(),
        prodsRes.json(),
        ordsRes.json(),
        paysRes.json(),
        usersRes.json(),
        reportsRes.json()
      ]);

      setCategories(cats);
      setProducts(prods);
      setOrders(ords.reverse()); // latest first
      setPayments(pays);
      setUsers(ulist);
      setAnalytics(reports);
    } catch (e) {
      console.error(e);
      showToast("Failed loading administrative data panels", "error");
    } finally {
      setLoading(false);
    }
  };

  // --- ACTIONS ---

  // Category CRUD
  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { name: catName, description: catDesc, imageUrl: catImg };
    const method = editingCat ? "PUT" : "POST";
    const url = editingCat ? `/api/categories/${editingCat.id}` : "/api/categories";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast(editingCat ? "Category modified!" : "Category added successfully!", "success");
        setCatModalOpen(false);
        setEditingCat(null);
        loadAllAdminData();
      } else {
        const d = await res.json();
        showToast(d.error || "Execution failed", "error");
      }
    } catch (e: any) {
      showToast(e.message, "error");
    }
  };

  const handleDeleteCategory = async (id: number) => {
    if (confirm("Are you sure you want to delete this category? Active meals associated with this category will undergo Cascade delete!")) {
      try {
        const res = await fetch(`/api/categories/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          showToast("Category and child elements deleted", "info");
          loadAllAdminData();
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleOpenCatModal = (cat: Category | null) => {
    setEditingCat(cat);
    setCatName(cat ? cat.name : "");
    setCatDesc(cat ? cat.description || "" : "");
    setCatImg(cat ? cat.imageUrl || "" : "");
    setCatModalOpen(true);
  };

  // Product CRUD
  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodName,
      categoryId: parseInt(prodCatId),
      description: prodDesc,
      price: parseFloat(prodPrice),
      stockQty: parseInt(prodStock),
      imageUrl: prodImage,
      isAvailable: prodAvailable
    };
    const method = editingProd ? "PUT" : "POST";
    const url = editingProd ? `/api/products/${editingProd.id}` : "/api/products";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        showToast(editingProd ? "Portions updated!" : "Food item listed successfully!", "success");
        setProdModalOpen(false);
        setEditingProd(null);
        loadAllAdminData();
      } else {
        const d = await res.json();
        showToast(d.error || "Action failed", "error");
      }
    } catch (e: any) {
      showToast(e.message, "error");
    }
  };

  const handleDeleteProduct = async (id: number) => {
    if (confirm("Are you sure you want to remove this food item from directories?")) {
      try {
        const res = await fetch(`/api/products/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.ok) {
          showToast("Meal entry cleared", "info");
          loadAllAdminData();
        }
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleOpenProdModal = (prod: Product | null) => {
    setEditingProd(prod);
    setProdName(prod ? prod.name : "");
    setProdCatId(prod ? String(prod.categoryId) : categories[0]?.id ? String(categories[0].id) : "");
    setProdDesc(prod ? prod.description || "" : "");
    setProdPrice(prod ? String(prod.price) : "");
    setProdStock(prod ? String(prod.stockQty) : "");
    setProdImage(prod ? prod.imageUrl || "" : "");
    setProdAvailable(prod ? prod.isAvailable : true);
    setProdModalOpen(true);
  };

  // Order status transitions
  const handleSetOrderStatus = async (orderId: number, nextStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        showToast(`Order updated to '${nextStatus}'`, "success");
        loadAllAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Payment audits validation
  const handleVerifyReceipt = async (paymentId: number, approved: "Verified" | "Rejected") => {
    const referenceMatch = prompt("Type verifying merchant reference parameter (Optional):");
    try {
      const res = await fetch(`/api/payments/${paymentId}/verify`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: approved, reference: referenceMatch || undefined })
      });
      if (res.ok) {
        showToast(`Payment verify locks: ${approved}`, "success");
        loadAllAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Disable account log toggling
  const handleToggleUserBlocking = async (userId: number) => {
    try {
      const res = await fetch(`/api/auth/users/${userId}/toggle-status`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        loadAllAdminData();
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Save Settings Global System configure
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings({
        businessName: storeName,
        address: storeAddress,
        phone: storePhone,
        deliveryFee: parseFloat(storeDeliveryFee),
        gcashQr: storeGcash,
        mayaQr: storeMaya
      });
    } catch (e) {
      console.error(e);
    }
  };

  // --- REPORT GENERATION EXPORTERS SIMULATING ---
  const simulateExportCSV = () => {
    if (!analytics) return;
    const content = `Date,Product Name,Quantity sold,Revenue Accumulated\n` +
      analytics.bestSellers.map((s: any) => `2026-05,${s.name},${s.qty},PHP ${s.revenue.toFixed(2)}`).join("\n");

    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "Kayle_Sales_Report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast("Sales report spreadsheet downloaded successfully!", "success");
  };

  const simulateExportPDF = () => {
    window.print();
    showToast("Triggered active PDF print simulation layout", "info");
  };

  // Filtered orders list mapping
  const filteredOrdersList = orders.filter((o) => {
    if (orderFilter === "All") return true;
    return o.status === orderFilter;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col lg:flex-row gap-8 items-start">
      
      {/* Visual Workspace Sidebar */}
      <nav className="w-full lg:w-64 bg-slate-900 text-white rounded-2xl p-4 space-y-2 flex flex-row lg:flex-col overflow-x-auto shrink-0 select-none shadow-md">
        <div className="hidden lg:block p-4 border-b border-white/10 mb-4">
          <h2 className="text-sm font-black tracking-widest uppercase text-amber-500">KFC ADMIN</h2>
          <span className="text-[10px] text-gray-400">Terminal Control Hub</span>
        </div>

        <button
          onClick={() => setActiveTab("analytics")}
          className={`w-full text-left py-2.5 px-4 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
            activeTab === "analytics" ? "bg-amber-500 text-slate-950 font-black" : "text-gray-300 hover:bg-white/5"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          Analytics Dashboard
        </button>

        <button
          onClick={() => setActiveTab("orders")}
          className={`w-full text-left py-2.5 px-4 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
            activeTab === "orders" ? "bg-amber-500 text-slate-950 font-black" : "text-gray-300 hover:bg-white/5"
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          Active Orders ({orders.filter((o) => ["Pending", "Confirmed", "Preparing", "Ready for Pickup"].includes(o.status)).length})
        </button>

        <button
          onClick={() => setActiveTab("products")}
          className={`w-full text-left py-2.5 px-4 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
            activeTab === "products" ? "bg-amber-500 text-slate-950 font-black" : "text-gray-300 hover:bg-white/5"
          }`}
        >
          <Boxes className="w-4 h-4" />
          Meal Offerings
        </button>

        <button
          onClick={() => setActiveTab("categories")}
          className={`w-full text-left py-2.5 px-4 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
            activeTab === "categories" ? "bg-amber-500 text-slate-950 font-black" : "text-gray-300 hover:bg-white/5"
          }`}
        >
          <Sliders className="w-4 h-4" />
          Stall Categories
        </button>

        <button
          onClick={() => setActiveTab("payments")}
          className={`w-full text-left py-2.5 px-4 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
            activeTab === "payments" ? "bg-amber-500 text-slate-950 font-black" : "text-gray-300 hover:bg-white/5"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          Verify Payments ({payments.filter((p) => p.status === "Unverified").length})
        </button>

        <button
          onClick={() => setActiveTab("users")}
          className={`w-full text-left py-2.5 px-4 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
            activeTab === "users" ? "bg-amber-500 text-slate-950 font-black" : "text-gray-350 hover:bg-white/5"
          }`}
        >
          <UserX className="w-4 h-4" />
          Manage Accounts
        </button>

        <button
          onClick={() => setActiveTab("settings")}
          className={`w-full text-left py-2.5 px-4 rounded-xl font-bold text-xs flex items-center gap-2 transition-all shrink-0 cursor-pointer ${
            activeTab === "settings" ? "bg-amber-500 text-slate-950 font-black" : "text-gray-305 hover:bg-white/5"
          }`}
        >
          <Sliders className="w-4 h-4" />
          Store Parameters
        </button>
      </nav>

      {/* Primary administrative board content modules sheets */}
      <main className="flex-1 w-full bg-white border border-gray-100 rounded-2xl shadow-sm p-6 overflow-hidden min-h-[70vh]">
        {loading ? (
          <div className="py-20 text-center text-gray-400 flex flex-col justify-center items-center gap-4">
            <RefreshCcw className="w-8 h-8 animate-spin text-amber-500" />
            <p className="font-semibold text-sm">Syncing system metrics...</p>
          </div>
        ) : (
          <>
            {/* === TAB 1: ANALYTICS SHEET === */}
            {activeTab === "analytics" && analytics && (
              <div className="space-y-8 animate-fade-in text-gray-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-baseline gap-4 border-b border-gray-50 pb-5">
                  <div>
                    <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider">Reports</span>
                    <h2 className="text-xl font-black text-gray-900 mt-1">Stalls Performance Ledger</h2>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={simulateExportCSV}
                      className="py-2 px-4 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-250 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-4 h-4" />
                      Export Excel (CSV)
                    </button>
                    <button
                      onClick={simulateExportPDF}
                      className="py-2 px-4 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-250 font-bold rounded-xl text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-4 h-4" />
                      Print Reports
                    </button>
                  </div>
                </div>

                {/* KPI Metrics card grids */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div className="bg-orange-50/50 p-5 rounded-2xl border border-orange-100 shadow-sm relative overflow-hidden">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-orange-900 block">Total Gross Sales</span>
                    <strong className="text-2xl font-black text-orange-600 block mt-1">₱{analytics.totalSales.toFixed(2)}</strong>
                    <div className="absolute top-4 right-4 text-orange-500/20">
                      <TrendingUp className="w-12 h-12" />
                    </div>
                  </div>

                  <div className="bg-blue-50/50 p-5 rounded-2xl border border-blue-100 shadow-sm relative overflow-hidden">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-blue-900 block">Orders Booked</span>
                    <strong className="text-2xl font-black text-blue-600 block mt-1">{analytics.totalOrdersCount} receipts</strong>
                  </div>

                  <div className="bg-amber-50/50 p-5 rounded-2xl border border-amber-100 shadow-sm relative overflow-hidden">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-amber-900 block">Pending Reviews</span>
                    <strong className="text-2xl font-black text-amber-600 block mt-1">{analytics.pendingCount} boxes</strong>
                  </div>

                  <div className="bg-rose-50/50 p-5 rounded-2xl border border-rose-100 shadow-sm relative overflow-hidden">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-rose-900 block">Cancelled Trays</span>
                    <strong className="text-2xl font-black text-rose-600 block mt-1">{analytics.cancelledCount} bills</strong>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4">
                  
                  {/* Visual SVG Sales charts block */}
                  <div className="bg-white p-5 border border-gray-100 rounded-2xl shadow-sm space-y-4">
                    <h3 className="font-bold text-xs text-slate-500 uppercase tracking-widest">Revenue Projections Weekly</h3>
                    
                    <div className="pt-4">
                      {/* Responsive bar drawing inside SVG */}
                      <svg viewBox="0 0 400 200" className="w-full h-48">
                        {/* Render sales bars dynamically */}
                        {analytics.dailyBreakdown.map((d: any, i: number) => {
                          const maxVal = Math.max(...analytics.dailyBreakdown.map((b: any) => b.amount)) || 1000;
                          const barHeight = (d.amount / maxVal) * 120; // max SVG height limit 120
                          const x = 30 + i * 50;
                          const y = 150 - barHeight;

                          return (
                            <g key={i}>
                              <rect
                                x={x}
                                y={y}
                                width="25"
                                height={barHeight}
                                fill="#f97316"
                                rx="3"
                                className="transition-all hover:fill-amber-500"
                              />
                              <text x={x + 12} y="170" fontSize="10" textAnchor="middle" fill="#64748b" fontWeight="bold">
                                {d.dayName.slice(0, 3)}
                              </text>
                              <text x={x + 12} y={y - 10} fontSize="8" textAnchor="middle" fill="#0f172a" fontWeight="black">
                                ₱{d.amount.toFixed(0)}
                              </text>
                            </g>
                          );
                        })}
                        {/* Horizontal base line */}
                        <line x1="10" y1="150" x2="390" y2="150" stroke="#cbd5e1" strokeWidth="1" />
                      </svg>
                    </div>
                  </div>

                  {/* Best Selling dishes lists */}
                  <div className="bg-white p-5 border border-gray-100 rounded-2xl shadow-sm space-y-4">
                    <h3 className="font-bold text-xs text-slate-500 uppercase tracking-widest pb-3 border-b">
                      Stall Bestsellers Top ranking
                    </h3>

                    <div className="space-y-3">
                      {analytics.bestSellers.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center text-xs">
                          <div className="flex items-center gap-3">
                            <span className="w-5 h-5 bg-amber-100 text-amber-600 rounded-full font-black flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="text-gray-900 font-bold">{item.name}</span>
                          </div>
                          <div className="text-right">
                            <span className="text-gray-400 block">{item.qty} items sold</span>
                            <strong className="text-orange-600 font-black">₱{item.revenue.toFixed(2)}</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            )}

            {/* === TAB 2: ACTIVE ORDERS QUEUE === */}
            {activeTab === "orders" && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-baseline gap-4">
                  <div>
                    <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider">Queue</span>
                    <h2 className="text-xl font-black text-gray-900 mt-1">Customer Orders Pipeline</h2>
                  </div>

                  {/* Filters states */}
                  <div className="flex gap-1.5 bg-gray-100 p-1 rounded-xl scrollbar-none overflow-x-auto select-none">
                    {["All", "Pending", "Confirmed", "Preparing", "Ready for Pickup", "Completed", "Cancelled"].map((st) => (
                      <button
                        key={st}
                        onClick={() => setOrderFilter(st)}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wide cursor-pointer whitespace-nowrap transition-colors ${
                          orderFilter === st ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-950"
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border border-gray-100 rounded-xl overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600 font-extrabold border-b border-gray-100">
                        <th className="p-4">Reference</th>
                        <th className="p-4">Payment Method</th>
                        <th className="p-4">Meals Combo</th>
                        <th className="p-4">Checkout Total</th>
                        <th className="p-4">Status</th>
                        <th className="p-4 text-right">Actions Queue</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-55">
                      {filteredOrdersList.map((ord) => (
                        <tr key={ord.id} className="hover:bg-gray-50/50">
                          <td className="p-4">
                            <strong className="text-gray-950 block">{ord.orderCode}</strong>
                            <span className="text-[10px] text-gray-400 block">{new Date(ord.createdAt).toLocaleDateString()}</span>
                          </td>
                          <td className="p-4">
                            <span className="px-2 py-0.5 bg-gray-100 rounded text-slate-700">
                              {ord.paymentMethod}
                            </span>
                          </td>
                          <td className="p-4">
                            <div className="flex flex-col gap-1.5 max-w-xs">
                              {ord.items.map((i) => (
                                <div key={i.id} className="flex items-center gap-2">
                                  {i.imageUrl && (
                                    <img
                                      src={i.imageUrl}
                                      alt={i.name}
                                      className="w-7 h-7 object-cover rounded border border-gray-200"
                                    />
                                  )}
                                  <span className="font-semibold text-gray-900">
                                    {i.quantity}x {i.name}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </td>
                          <td className="p-4 font-bold text-orange-600 font-mono">
                            ₱{ord.totalAmount.toFixed(2)}
                          </td>
                          <td className="p-4 font-black text-[10px] uppercase">
                            {ord.status}
                          </td>
                          <td className="p-4 text-right space-x-1 whitespace-nowrap">
                            {ord.status === "Pending" && (
                              <button
                                onClick={() => handleSetOrderStatus(ord.id, "Confirmed")}
                                className="py-1 px-2.5 bg-blue-50 text-blue-700 hover:bg-blue-150 rounded font-semibold transition-all cursor-pointer"
                              >
                                Accept Order
                              </button>
                            )}
                            {ord.status === "Confirmed" && (
                              <button
                                onClick={() => handleSetOrderStatus(ord.id, "Preparing")}
                                className="py-1 px-2.5 bg-orange-55 text-orange-700 hover:bg-orange-100 rounded font-semibold transition-all cursor-pointer"
                              >
                                Prepare Dishes
                              </button>
                            )}
                            {ord.status === "Preparing" && (
                              <button
                                onClick={() => handleSetOrderStatus(ord.id, "Ready for Pickup")}
                                className="py-1 px-2.5 bg-indigo-55 text-indigo-700 hover:bg-indigo-100 rounded font-semibold transition-all cursor-pointer"
                              >
                                Counter Pickup
                              </button>
                            )}
                            {ord.status === "Ready for Pickup" && (
                              <button
                                onClick={() => handleSetOrderStatus(ord.id, "Completed")}
                                className="py-1 px-2.5 bg-emerald-55 text-emerald-700 hover:bg-emerald-100 rounded font-semibold transition-all cursor-pointer"
                              >
                                Complete Tray
                              </button>
                            )}
                            {ord.status !== "Completed" && ord.status !== "Cancelled" && (
                              <button
                                onClick={() => handleSetOrderStatus(ord.id, "Cancelled")}
                                className="py-1 px-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded"
                                title="Reject / Cancel"
                              >
                                Reject
                              </button>
                            )}
                            <button
                              onClick={() => setSelectedReceipt(ord)}
                              className="p-1 px-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-150 text-gray-600 rounded"
                            >
                              Invoice
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* === TAB 3: PRODUCTS MANAGER === */}
            {activeTab === "products" && (
              <div className="space-y-6 animate-fade-in text-gray-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-baseline gap-4 pb-5 border-b border-gray-100">
                  <div>
                    <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider">Catalog</span>
                    <h2 className="text-xl font-black text-gray-900 mt-1">Dishes & Stalls Catalog</h2>
                  </div>

                  <button
                    onClick={() => handleOpenProdModal(null)}
                    className="py-2.5 px-4 bg-orange-500 text-white hover:bg-orange-600 font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    List New Category Meal
                  </button>
                </div>

                <div className="border border-gray-100 rounded-xl overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600 font-extrabold border-b border-gray-100">
                        <th className="p-4">Visual</th>
                        <th className="p-4">Name</th>
                        <th className="p-4">Stall Category</th>
                        <th className="p-4">Price Value</th>
                        <th className="p-4">Active Stock Remaining</th>
                        <th className="p-4 text-right">Actions CRUD</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-55">
                      {products.map((prod) => (
                        <tr key={prod.id} className="hover:bg-gray-50/50">
                          <td className="p-4">
                            <img
                              src={prod.imageUrl}
                              alt={prod.name}
                              className="w-10 h-10 object-cover rounded-lg border border-gray-100"
                            />
                          </td>
                          <td className="p-4 font-bold text-gray-950">{prod.name}</td>
                          <td className="p-4">
                            {categories.find((c) => c.id === prod.categoryId)?.name || "Stall Listing"}
                          </td>
                          <td className="p-4 font-bold text-gray-900">₱{prod.price.toFixed(2)}</td>
                          <td className="p-4">
                            <span className={`font-bold ${prod.stockQty <= 10 ? "text-amber-600" : "text-gray-600"}`}>
                              {prod.stockQty} portions remaining
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              onClick={() => handleOpenProdModal(prod)}
                              className="p-1.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-gray-600 rounded"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod.id)}
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 rounded"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* === TAB 4: CATEGORIES MANAGER === */}
            {activeTab === "categories" && (
              <div className="space-y-6 animate-fade-in text-gray-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-baseline gap-4 pb-5 border-b border-gray-100">
                  <div>
                    <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider font-bold">Stalls</span>
                    <h2 className="text-xl font-black text-gray-950 mt-1">Stalls Definitions Settings</h2>
                  </div>

                  <button
                    onClick={() => handleOpenCatModal(null)}
                    className="py-2.5 px-4 bg-orange-500 text-white hover:bg-orange-600 font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Register Food Stall
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="border border-gray-100 p-5 rounded-2xl flex items-start gap-4 shadow-sm relative group bg-white hover:border-orange-100 transition-all"
                    >
                      <img
                        src={cat.imageUrl}
                        alt={cat.name}
                        className="w-14 h-14 object-cover rounded-xl shadow-sm border border-gray-100 shrink-0"
                      />
                      <div className="space-y-1">
                        <h4 className="font-extrabold text-gray-900">{cat.name}</h4>
                        <p className="text-xs text-gray-400 leading-normal line-clamp-2">{cat.description || "Fresh food court section available."}</p>
                      </div>

                      <div className="absolute top-4 right-4 flex gap-1 bg-white p-1 rounded-lg border opacity-90 transition-all group-hover:opacity-100">
                        <button
                          onClick={() => handleOpenCatModal(cat)}
                          className="p-1 hover:text-orange-500 transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="p-1 hover:text-red-650 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* === TAB 5: AUDIT PAYMENTS === */}
            {activeTab === "payments" && (
              <div className="space-y-6 animate-fade-in text-gray-800">
                <div>
                  <span className="text-xs uppercase font-bold text-orange-600 tracking-wider">Gateway</span>
                  <h2 className="text-xl font-black text-gray-950 mt-1">GCash / Maya Verification Ledgers</h2>
                </div>

                <div className="border border-gray-100 rounded-xl overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600 font-bold border-b border-gray-100">
                        <th className="p-4">Paid Amount</th>
                        <th className="p-4">Method</th>
                        <th className="p-4">Attachment Slip</th>
                        <th className="p-4">Verified References No</th>
                        <th className="p-4">Verification Status</th>
                        <th className="p-4 text-right">Approval Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-55">
                      {payments.map((p) => (
                        <tr key={p.id} className="hover:bg-gray-50/50">
                          <td className="p-4 font-bold text-gray-950">₱{p.amountPaid.toFixed(2)}</td>
                          <td className="p-4 font-semibold text-slate-700">{p.paymentMethod}</td>
                          <td className="p-4">
                            {p.proofImage ? (
                              <button
                                onClick={() => setProofViewingUrl(p.proofImage)}
                                className="text-xs text-orange-500 font-bold hover:underline cursor-pointer flex items-center gap-1.5"
                              >
                                <Eye className="w-4 h-4" />
                                View image receipt
                              </button>
                            ) : (
                              <span className="text-gray-400 italic">No receipt file uploaded</span>
                            )}
                          </td>
                          <td className="p-4 max-w-xs font-mono">
                            {p.transactionReference || <span className="text-gray-350 italic">Reference pending</span>}
                          </td>
                          <td className="p-4">
                            <span className={`font-bold tracking-wide text-[10px] uppercase `}>
                              {p.status}
                            </span>
                          </td>
                          <td className="p-4 text-right space-x-1 whitespace-nowrap">
                            {p.status === "Unverified" && (
                              <>
                                <button
                                  onClick={() => handleVerifyReceipt(p.id, "Verified")}
                                  className="py-1 px-2.5 bg-emerald-55 text-emerald-800 hover:bg-emerald-100 rounded inline-flex items-center gap-1"
                                >
                                  <Check className="w-3.5 h-3.5" /> Approved
                                </button>
                                <button
                                  onClick={() => handleVerifyReceipt(p.id, "Rejected")}
                                  className="py-1 px-2.5 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded inline-flex items-center gap-1"
                                >
                                  <X className="w-3.5 h-3.5" /> Decline
                                </button>
                              </>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* === TAB 6: ACCOUNT DIRECTORY === */}
            {activeTab === "users" && (
              <div className="space-y-6 animate-fade-in text-gray-800">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-baseline gap-4 pb-5 border-b border-gray-100">
                  <div>
                    <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider">Directory</span>
                    <h2 className="text-xl font-black text-gray-950 mt-1">System Registered Accounts</h2>
                  </div>

                  <div className="relative w-full md:max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 focus:border-orange-500 rounded-xl text-xs outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="border border-gray-100 rounded-xl overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-gray-50 text-gray-600 font-bold border-b border-gray-100">
                        <th className="p-4">FullName</th>
                        <th className="p-4">Email</th>
                        <th className="p-4">Role status</th>
                        <th className="p-4">Status profile</th>
                        <th className="p-4 text-right">Actions blockers</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-55">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-gray-50/50">
                          <td className="p-4 font-bold text-gray-900">{u.name}</td>
                          <td className="p-4">{u.email}</td>
                          <td className="p-4 uppercase text-[10px] font-black">{u.role}</td>
                          <td className="p-4 font-extrabold uppercase text-[10px]">
                            {u.status}
                          </td>
                          <td className="p-4 text-right whitespace-nowrap">
                            <button
                              disabled={u.email === "admin@kaylefoodcourt.com"}
                              onClick={() => handleToggleUserBlocking(u.id)}
                              className={`py-1 px-2.5 rounded font-bold transition-all ${
                                u.status === "active"
                                  ? "bg-rose-50 text-rose-600 hover:bg-rose-100"
                                  : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              } disabled:opacity-50 disabled:cursor-not-allowed`}
                            >
                              {u.status === "active" ? "Block Access" : "Unblock Account"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* === TAB 7: SETTINGS CONFIG SHEET === */}
            {activeTab === "settings" && (
              <form onSubmit={handleSaveSettings} className="space-y-6 animate-fade-in text-gray-800">
                <div className="border-b border-gray-100 pb-5">
                  <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider font-bold">Parameters</span>
                  <h2 className="text-xl font-black text-gray-950 mt-1">Manage Kayle Food Crave System Configuration</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Business Stall Name
                    </label>
                    <input
                      required
                      type="text"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-150 py-3 px-4 text-xs rounded-xl outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Delivery Booker Rate fee (PHP)
                    </label>
                    <input
                      required
                      type="number"
                      value={storeDeliveryFee}
                      onChange={(e) => setStoreDeliveryFee(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-150 py-3 px-4 text-xs rounded-xl outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Store Address
                    </label>
                    <input
                      required
                      type="text"
                      value={storeAddress}
                      onChange={(e) => setStoreAddress(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-150 py-3 px-4 text-xs rounded-xl outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Contact Hotline phone No
                    </label>
                    <input
                      required
                      type="text"
                      value={storePhone}
                      onChange={(e) => setStorePhone(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-150 py-3 px-4 text-xs rounded-xl outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      GCash Merchant QR Code image link
                    </label>
                    <input
                      required
                      type="text"
                      value={storeGcash}
                      onChange={(e) => setStoreGcash(e.target.value)}
                      className="w-full bg-gray-55 border border-gray-150 py-3 px-4 text-xs rounded-xl outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                      Maya merchant QR Code image link
                    </label>
                    <input
                      required
                      type="text"
                      value={storeMaya}
                      onChange={(e) => setStoreMaya(e.target.value)}
                      className="w-full bg-gray-55 border border-gray-150 py-3 px-4 text-xs rounded-xl outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 bg-gray-900 text-white font-bold text-xs rounded-xl hover:bg-orange-500 cursor-pointer select-none shadow-md transition-colors"
                >
                  Save Global Settings Parameters
                </button>
              </form>
            )}
          </>
        )}
      </main>

      {/* --- INLINE EDIT DISH OFFERINGS MODAL ARCHITECTURE --- */}
      {prodModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in text-gray-850">
          <form onSubmit={handleSaveProduct} className="bg-white p-6 rounded-2xl w-full max-w-lg shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-black text-gray-900 border-b pb-3 mb-4">
              {editingProd ? "Modify listed food combination" : "List Specialty Food Stall Combo"}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Product Title</label>
                <input
                  required
                  type="text"
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  className="w-full bg-gray-50/50 border border-gray-200 focus:border-orange-500 py-2.5 px-3 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Food Stall Division / Category</label>
                <select
                  value={prodCatId}
                  onChange={(e) => setProdCatId(e.target.value)}
                  className="w-full bg-gray-50/50 border border-gray-200 focus:border-orange-300 py-2.5 px-3 rounded-xl outline-none cursor-pointer text-xs"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-1">Serving Price Value (PHP)</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  className="w-full bg-gray-50/50 border border-gray-205 focus:border-orange-500 py-2.5 px-3 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Daily Stock Portions Quantity</label>
                <input
                  required
                  type="number"
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  className="w-full bg-gray-50/50 border border-gray-205 focus:border-orange-500 py-2.5 px-3 rounded-xl outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold mb-1">High-quality Image URL location</label>
                <input
                  type="text"
                  value={prodImage}
                  onChange={(e) => setProdImage(e.target.value)}
                  placeholder="Paste Unsplash link"
                  className="w-full bg-gray-50/55 border border-gray-201 text-xs py-2.5 px-3 rounded-xl outline-none"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block font-semibold mb-1">Details Ingredients specifications</label>
                <textarea
                  rows={2}
                  value={prodDesc}
                  onChange={(e) => setProdDesc(e.target.value)}
                  className="w-full bg-gray-50/50 border border-gray-200 focus:border-orange-300 py-2.5 px-3 rounded-xl outline-none resize-none text-xs"
                />
              </div>

              <div className="md:col-span-2 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="availchk"
                  checked={prodAvailable}
                  onChange={(e) => setProdAvailable(e.target.checked)}
                  className="w-4 h-4 cursor-pointer text-orange-500"
                />
                <label htmlFor="availchk" className="font-semibold cursor-pointer">
                  Toggle Instant Stall offering available
                </label>
              </div>
            </div>

            <div className="flex gap-2 justify-end mt-6 pt-4 border-t">
              <button
                type="button"
                onClick={() => setProdModalOpen(false)}
                className="py-2.5 px-4 bg-gray-100 hover:bg-gray-150 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-2.5 px-5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-md cursor-pointer select-none"
              >
                Save Food Stall Dish
              </button>
            </div>
          </form>
        </div>
      )}

      {/* --- INLINE EDIT STALL CATEGORY MODAL ARCHITECTURE --- */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in text-gray-850">
          <form onSubmit={handleSaveCategory} className="bg-white p-6 rounded-2xl w-full max-w-md shadow-2xl relative">
            <h3 className="text-base font-black text-gray-900 border-b pb-3 mb-4">
              {editingCat ? "Modify Food Stall Category" : "Register Food Stall Category"}
            </h3>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold mb-1">Stall Category Division</label>
                <input
                  required
                  type="text"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full bg-gray-55 border py-2.5 px-3 rounded-xl outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">High-quality Stall Backdrop Image Link URL</label>
                <input
                  type="text"
                  value={catImg}
                  onChange={(e) => setCatImg(e.target.value)}
                  className="w-full bg-gray-55 border py-2.5 px-3 rounded-xl outline-none text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold mb-1">Stall Overview description</label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full bg-gray-55 border py-2.5 px-3 rounded-xl outline-none resize-none text-xs"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end mt-6 pt-4 border-t">
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="py-2.5 px-4 bg-gray-100 hover:bg-gray-150 rounded-xl"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="py-2.5 px-5 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl shadow-md cursor-pointer"
              >
                Save Stall Category
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Expanded verification payment slip viewer */}
      {proofViewingUrl && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-gray-950/85 backdrop-blur-sm animate-fade-in">
          <div className="relative max-w-xl max-h-[85vh] bg-white rounded-2xl p-4 shadow-2xl">
            <button
              onClick={() => setProofViewingUrl(null)}
              className="absolute -top-3 -right-3 p-2 bg-rose-600 hover:bg-rose-700 text-white rounded-full transition-all cursor-pointer shadow-md"
            >
              <X className="w-4 h-4" />
            </button>
            <img
              src={proofViewingUrl}
              alt="Verification receipt proof"
              className="max-w-full max-h-[75vh] object-contain rounded-lg shadow"
            />
          </div>
        </div>
      )}

      {/* --- RECEIPT INVOICES WINDOW PRINT MODE --- */}
      {selectedReceipt && (
        <ReceiptModal
          order={selectedReceipt}
          settings={settings}
          onClose={() => setSelectedReceipt(null)}
        />
      )}

    </div>
  );
}
