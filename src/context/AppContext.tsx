import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { User, Category, Product, CartItem, Order, AppNotification, StoreSettings } from "../types";

interface Toast {
  message: string;
  type: "success" | "error" | "info";
}

interface AppContextType {
  user: User | null;
  token: string | null;
  cart: CartItem[];
  settings: StoreSettings | null;
  notifications: AppNotification[];
  toast: Toast | null;
  unreadCount: number;
  loginIdx: (email: string, pass: string, remember: boolean) => Promise<any>;
  registerIdx: (name: string, email: string, pass: string, phone: string, address: string) => Promise<any>;
  logoutIdx: () => void;
  updateProfileIdx: (data: any) => Promise<any>;
  forgotPasswordIdx: (email: string) => Promise<any>;
  fetchSettings: () => Promise<void>;
  updateSettings: (data: any) => Promise<any>;
  addToCart: (product: Product, quantity: number, notes?: string) => void;
  removeFromCart: (productId: number) => void;
  updateCartQty: (productId: number, qty: number) => void;
  clearCart: () => void;
  getCartTotal: () => { subtotal: number; delivery: number; total: number };
  placeOrder: (deliveryAddress: string, phone: string, notes: string, paymentMethod: "Cash" | "GCash" | "Maya", proofImage?: string) => Promise<any>;
  fetchOrders: () => Promise<Order[]>;
  updateOrderStatus: (orderId: number, status: string) => Promise<any>;
  verifyPayment: (paymentId: number, status: string, reference?: string) => Promise<any>;
  fetchAllPayments: () => Promise<any[]>;
  fetchUsers: (search?: string) => Promise<User[]>;
  toggleUserStatus: (targetUserId: number) => Promise<any>;
  fetchSalesReport: () => Promise<any>;
  markNotificationRead: (id: number) => Promise<void>;
  showToast: (message: string, type?: "success" | "error" | "info") => void;
  hideToast: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [settings, setSettings] = useState<StoreSettings | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toast, setToast] = useState<Toast | null>(null);

  // Initialize Auth & Cart from localStorage or defaults
  useEffect(() => {
    const storedToken = localStorage.getItem("kfc_token");
    const storedUser = localStorage.getItem("kfc_user");
    const storedCart = localStorage.getItem("kfc_cart");

    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }

    if (storedCart) {
      try {
        setCart(JSON.parse(storedCart));
      } catch (e) {
        setCart([]);
      }
    }

    fetchSettings();
  }, []);

  // Save cart changes immediately
  useEffect(() => {
    localStorage.setItem("kfc_cart", JSON.stringify(cart));
  }, [cart]);

  // Periodic notification checks for active logged-in customers
  useEffect(() => {
    if (!token || !user || user.role === "admin") return;

    const interval = setInterval(() => {
      fetchNotifications();
    }, 15000); // Poll every 15s

    fetchNotifications();

    return () => clearInterval(interval);
  }, [token, user]);

  // Toast auto-dismisser
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  // Clear or show custom Toast message
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToast({ message, type });
  };

  const hideToast = () => setToast(null);

  // Fetch standard business settings
  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
      }
    } catch (e) {
      console.error("Failed fetching configuration settings", e);
    }
  };

  const updateSettings = async (payload: any) => {
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed updating settings");
      setSettings(data.settings);
      showToast("Store settings updated successfully", "success");
      return data;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  // Auth Operations
  const loginIdx = async (email: string, pass: string, remember: boolean) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Authentication failed");

      setToken(data.token);
      setUser(data.user);

      if (remember) {
        localStorage.setItem("kfc_token", data.token);
        localStorage.setItem("kfc_user", JSON.stringify(data.user));
      } else {
        sessionStorage.setItem("kfc_token", data.token);
        sessionStorage.setItem("kfc_user", JSON.stringify(data.user));
        localStorage.removeItem("kfc_token");
        localStorage.removeItem("kfc_user");
      }

      showToast(`Welcome back, ${data.user.name}!`, "success");
      return data;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const registerIdx = async (name: string, email: string, pass: string, phone: string, address: string) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password: pass, phone, address }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Registration failed");

      setToken(data.token);
      setUser(data.user);
      localStorage.setItem("kfc_token", data.token);
      localStorage.setItem("kfc_user", JSON.stringify(data.user));

      showToast("Verification complete! Welcome to Kayle Food Crave.", "success");
      return data;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const logoutIdx = () => {
    setToken(null);
    setUser(null);
    setCart([]);
    setNotifications([]);
    localStorage.removeItem("kfc_token");
    localStorage.removeItem("kfc_user");
    localStorage.removeItem("kfc_cart");
    sessionStorage.removeItem("kfc_token");
    sessionStorage.removeItem("kfc_user");
    showToast("Successfully logged out. See you again soon!", "info");
  };

  const updateProfileIdx = async (payload: any) => {
    try {
      const res = await fetch("/api/auth/profile/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update profile details");

      setUser(data.user);
      localStorage.setItem("kfc_user", JSON.stringify(data.user));
      showToast("Profile details updated successfully", "success");
      return data;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const forgotPasswordIdx = async (email: string) => {
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed resetting access");
      showToast(data.message, "info");
      return data;
    } catch (e: any) {
      showToast(e.message, "error");
      throw e;
    }
  };

  // Cart Operations
  const addToCart = (product: Product, quantity: number, notes?: string) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex((item) => item.productId === product.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        if (notes) updated[existingIdx].notes = notes;
        showToast(`Updated quantity for ${product.name}!`, "success");
        return updated;
      }
      showToast(`Added ${product.name} to your tray!`, "success");
      return [...prev, { productId: product.id, product, quantity, notes: notes || "" }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => {
      const match = prev.find((item) => item.productId === productId);
      if (match) {
        showToast(`Removed ${match.product.name} from tray`, "info");
      }
      return prev.filter((item) => item.productId !== productId);
    });
  };

  const updateCartQty = (productId: number, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.productId === productId ? { ...item, quantity: qty } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
  };

  const getCartTotal = () => {
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    // Dine in / Store Cash means 0 delivery fee. If client logs GCash / Maya delivery fee is charged
    const delivery = cart.length === 0 ? 0 : (settings?.deliveryFee || 49.00);
    return {
      subtotal,
      delivery,
      total: subtotal + delivery,
    };
  };

  // Order Operations
  const placeOrder = async (deliveryAddress: string, phone: string, notes: string, paymentMethod: "Cash" | "GCash" | "Maya", proofImage?: string) => {
    try {
      const { subtotal } = getCartTotal();
      const orderPayload = {
        items: cart.map((c) => ({
          productId: c.productId,
          quantity: c.quantity,
          notes: c.notes,
        })),
        paymentMethod,
        deliveryAddress: paymentMethod === "Cash" ? "Store Dine-in / Take-out" : deliveryAddress,
        phone,
        notes,
        proofImage: proofImage || "",
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderPayload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order placement failed");

      clearCart();
      showToast("Order submitted successfully!", "success");
      fetchNotifications();
      return data.order;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const fetchOrders = async (): Promise<Order[]> => {
    try {
      const res = await fetch("/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Could not fetch orders list");
      return await res.json();
    } catch (e) {
      console.error(e);
      return [];
    }
  };

  const updateOrderStatus = async (orderId: number, status: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed updating status");
      showToast(`Order status set to '${status}'`, "success");
      return data.order;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  // Payments verification
  const fetchAllPayments = async (): Promise<any[]> => {
    try {
      const res = await fetch("/api/payments", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Could not fetch payments ledger");
      return await res.json();
    } catch (e) {
      console.error(e);
      return [];
    }
  };

  const verifyPayment = async (paymentId: number, status: string, reference?: string) => {
    try {
      const res = await fetch(`/api/payments/${paymentId}/verify`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status, reference }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Payment verification failed");
      showToast(`Payment reference marks: ${status}`, "success");
      return data.payment;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  // Admin user administration
  const fetchUsers = async (search?: string): Promise<User[]> => {
    try {
      let query = "";
      if (search) query = `?search=${encodeURIComponent(search)}`;
      const res = await fetch(`/api/auth/users${query}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed fetching users");
      return await res.json();
    } catch (e) {
      console.error(e);
      return [];
    }
  };

  const toggleUserStatus = async (targetUserId: number) => {
    try {
      const res = await fetch(`/api/auth/users/${targetUserId}/toggle-status`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Change status failed");
      showToast(data.message, "success");
      return data;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  // Analytics Reports
  const fetchSalesReport = async () => {
    try {
      const res = await fetch("/api/reports/sales-summary", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed fetching analytics");
      return await res.json();
    } catch (e) {
      console.error(e);
      return null;
    }
  };

  // Notification methods
  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (e) {
      console.log("Silent error catching logs", e);
    }
  };

  const markNotificationRead = async (id: number) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
        );
      }
    } catch (e) {
      console.error(e);
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <AppContext.Provider
      value={{
        user,
        token,
        cart,
        settings,
        notifications,
        toast,
        unreadCount,
        loginIdx,
        registerIdx,
        logoutIdx,
        updateProfileIdx,
        forgotPasswordIdx,
        fetchSettings,
        updateSettings,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        getCartTotal,
        placeOrder,
        fetchOrders,
        updateOrderStatus,
        verifyPayment,
        fetchAllPayments,
        fetchUsers,
        toggleUserStatus,
        fetchSalesReport,
        markNotificationRead,
        showToast,
        hideToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used inside an AppProvider container");
  }
  return context;
}
