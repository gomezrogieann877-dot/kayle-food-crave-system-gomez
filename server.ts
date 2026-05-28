import express from "express";
import path from "path";
import cors from "cors";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import { createServer as createViteServer } from "vite";
import { db } from "./server/db.ts";

const JWT_SECRET = process.env.JWT_SECRET || "KAYLE_SUPER_SECRET_KEY_12345!";
const PORT = 3000;

// Set up Multer with simple memory storage (efficient and container-safe)
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

async function startServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ extended: true, limit: "50mb" }));

  // Helper function to generate safe unique order code
  function generateOrderCode() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "KFC-";
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  // --- CUSTOM JWT AUTHENTICATION MIDDLEWARES ---
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({ error: "Access token is missing" });
    }

    jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
      if (err) {
        return res.status(403).json({ error: "Invalid or expired token" });
      }
      req.user = decoded;
      next();
    });
  };

  const requireAdmin = (req: any, res: any, next: any) => {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ error: "Requires administrator permissions" });
    }
    next();
  };

  // ==========================================
  // 1. AUTHENTICATION & USER MANAGEMENT
  // ==========================================

  // POST: Register User
  app.post("/api/auth/register", (req, res) => {
    const { name, email, password, phone, address } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required" });
    }

    const existingUser = db.getUserByEmail(email);
    if (existingUser) {
      return res.status(400).json({ error: "Email address is already registered" });
    }

    const salt = bcrypt.genSaltSync(10);
    const hashedPassword = bcrypt.hashSync(password, salt);

    const users = db.getUsers();
    const newId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;

    const newUser = {
      id: newId,
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || "",
      address: address || "",
      role: "customer",
      status: "active",
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    db.saveUsers(users);

    const token = jwt.sign(
      { id: newUser.id, email: newUser.email, role: newUser.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.status(201).json({
      message: "Customer registered successfully",
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        address: newUser.address,
        role: newUser.role,
        status: newUser.status,
      }
    });
  });

  // POST: Login User
  app.post("/api/auth/login", (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Email and password are required" });
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      return res.status(400).json({ error: "Incorrect email or password" });
    }

    if (user.status === "disabled") {
      return res.status(403).json({ error: "Your account has been disabled. Please contact admin." });
    }

    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Incorrect email or password" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({
      message: "Successfully logged in",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        status: user.status
      }
    });
  });

  // GET: Get Authenticated Admin/Customer Profile
  app.get("/api/auth/profile", authenticateToken, (req: any, res) => {
    const user = db.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        status: user.status
      }
    });
  });

  // PUT: Update Profile
  app.put("/api/auth/profile/update", authenticateToken, (req: any, res) => {
    const { name, phone, address, currentPassword, newPassword } = req.body;
    const users = db.getUsers();
    const userIdx = users.findIndex((u) => u.id === req.user.id);

    if (userIdx === -1) {
      return res.status(404).json({ error: "User profile not found" });
    }

    const user = users[userIdx];

    // If attempting to update password, check old password
    if (newPassword && currentPassword) {
      const isMatch = bcrypt.compareSync(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: "Current password check failed" });
      }
      const salt = bcrypt.genSaltSync(10);
      user.password = bcrypt.hashSync(newPassword, salt);
    }

    if (name) user.name = name;
    user.phone = phone || "";
    user.address = address || "";

    users[userIdx] = user;
    db.saveUsers(users);

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        role: user.role,
        status: user.status
      }
    });
  });

  // POST: Forgot Password Mock UI Flow
  app.post("/api/auth/forgot-password", (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: "Email target is required" });
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      return res.status(404).json({ error: "No account found under that email" });
    }

    // Since this is a standalone demo simulation, reset standard pass to "password123"
    const salt = bcrypt.genSaltSync(10);
    const newHashed = bcrypt.hashSync("password123", salt);

    const users = db.getUsers();
    const uIdx = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());
    if (uIdx !== -1) {
      users[uIdx].password = newHashed;
      db.saveUsers(users);
    }

    res.json({
      message: "Success! We simulated sending a secure link. Password has been reset to: password123. Please log in & revise it.",
      tempPassword: "password123"
    });
  });

  // GET: Admin Fetch Accounts (Search & Disable)
  app.get("/api/auth/users", authenticateToken, requireAdmin, (req, res) => {
    const { search } = req.query;
    let accounts = db.getUsers();

    if (search) {
      const q = String(search).toLowerCase();
      accounts = accounts.filter(
        (u) =>
          u.name.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      );
    }

    res.json(accounts.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      phone: u.phone,
      address: u.address,
      role: u.role,
      status: u.status,
      createdAt: u.createdAt
    })));
  });

  // PUT: Disable/Toggle Account Status
  app.put("/api/auth/users/:id/toggle-status", authenticateToken, requireAdmin, (req: any, res) => {
    const targetId = parseInt(req.params.id);
    if (targetId === req.user.id) {
      return res.status(400).json({ error: "You cannot disable your own admin account" });
    }

    const users = db.getUsers();
    const uIdx = users.findIndex((u) => u.id === targetId);

    if (uIdx === -1) {
      return res.status(404).json({ error: "Target user not found" });
    }

    const currentStatus = users[uIdx].status;
    users[uIdx].status = currentStatus === "disabled" ? "active" : "disabled";
    db.saveUsers(users);

    res.json({
      message: `Account has been successfully ${users[uIdx].status}`,
      status: users[uIdx].status
    });
  });


  // ==========================================
  // 2. CATEGORY ARCHITECTURE
  // ==========================================

  // GET: Categories
  app.get("/api/categories", (req, res) => {
    res.json(db.getCategories());
  });

  // POST: Add Category (Admin)
  app.post("/api/categories", authenticateToken, requireAdmin, (req, res) => {
    const { name, description, imageUrl } = req.body;
    if (!name) {
      return res.status(400).json({ error: "Category title is required" });
    }

    const categories = db.getCategories();
    const newId = categories.length > 0 ? Math.max(...categories.map((c) => c.id)) + 1 : 1;

    const newCat = {
      id: newId,
      name,
      description: description || "",
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80"
    };

    categories.push(newCat);
    db.saveCategories(categories);
    res.status(201).json(newCat);
  });

  // PUT: Edit Category (Admin)
  app.put("/api/categories/:id", authenticateToken, requireAdmin, (req, res) => {
    const targetId = parseInt(req.params.id);
    const { name, description, imageUrl } = req.body;

    const categories = db.getCategories();
    const catIdx = categories.findIndex((c) => c.id === targetId);

    if (catIdx === -1) {
      return res.status(404).json({ error: "Category not found" });
    }

    if (name) categories[catIdx].name = name;
    if (description !== undefined) categories[catIdx].description = description;
    if (imageUrl) categories[catIdx].imageUrl = imageUrl;

    db.saveCategories(categories);
    res.json(categories[catIdx]);
  });

  // DELETE: Delete Category (Admin)
  app.delete("/api/categories/:id", authenticateToken, requireAdmin, (req, res) => {
    const targetId = parseInt(req.params.id);
    const categories = db.getCategories();
    const filtered = categories.filter((c) => c.id !== targetId);

    if (filtered.length === categories.length) {
      return res.status(404).json({ error: "Category not found" });
    }

    db.saveCategories(filtered);

    // Cascading delete - Remove products listed under deleted category
    const products = db.getProducts();
    const filteredProducts = products.filter((p) => p.categoryId !== targetId);
    db.saveProducts(filteredProducts);

    res.json({ message: "Category and associated meals successfully deleted (Cascade delete triggers)" });
  });


  // ==========================================
  // 3. PRODUCT PLATFORM
  // ==========================================

  // GET: Fetch Available / Filtered Food Items
  app.get("/api/products", (req, res) => {
    const products = db.getProducts();
    res.json(products);
  });

  // POST: Add Product (Admin)
  app.post("/api/products", authenticateToken, requireAdmin, (req, res) => {
    const { name, categoryId, description, price, imageUrl, isAvailable, stockQty } = req.body;

    if (!name || !categoryId || price === undefined) {
      return res.status(400).json({ error: "Name, category, and price are required values" });
    }

    const products = db.getProducts();
    const newId = products.length > 0 ? Math.max(...products.map((p) => p.id)) + 1 : 1;

    const newProd = {
      id: newId,
      name,
      categoryId: parseInt(categoryId),
      description: description || "",
      price: parseFloat(price),
      imageUrl: imageUrl || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=80",
      isAvailable: isAvailable !== undefined ? Boolean(isAvailable) : true,
      stockQty: stockQty !== undefined ? parseInt(stockQty) : 100
    };

    products.push(newProd);
    db.saveProducts(products);

    res.status(201).json(newProd);
  });

  // PUT: Edit Product (Admin)
  app.put("/api/products/:id", authenticateToken, requireAdmin, (req, res) => {
    const targetId = parseInt(req.params.id);
    const { name, categoryId, description, price, imageUrl, isAvailable, stockQty } = req.body;

    const products = db.getProducts();
    const pIdx = products.findIndex((p) => p.id === targetId);

    if (pIdx === -1) {
      return res.status(404).json({ error: "Meal offering not found" });
    }

    const prod = products[pIdx];

    if (name) prod.name = name;
    if (categoryId) prod.categoryId = parseInt(categoryId);
    if (description !== undefined) prod.description = description;
    if (price !== undefined) prod.price = parseFloat(price);
    if (imageUrl) prod.imageUrl = imageUrl;
    if (isAvailable !== undefined) prod.isAvailable = Boolean(isAvailable);
    if (stockQty !== undefined) prod.stockQty = parseInt(stockQty);

    products[pIdx] = prod;
    db.saveProducts(products);

    res.json(prod);
  });

  // DELETE: Delete Product (Admin)
  app.delete("/api/products/:id", authenticateToken, requireAdmin, (req, res) => {
    const targetId = parseInt(req.params.id);
    const products = db.getProducts();
    const filtered = products.filter((p) => p.id !== targetId);

    if (filtered.length === products.length) {
      return res.status(404).json({ error: "Product item not found" });
    }

    db.saveProducts(filtered);
    res.json({ message: "Food item offering successfully removed" });
  });


  // ==========================================
  // 4. CHECKOUT & ORDER INFRASTRUCTURE
  // ==========================================

  // POST: Customer Order Submission
  app.post("/api/orders", authenticateToken, (req: any, res) => {
    const { items, paymentMethod, deliveryAddress, phone, notes, proofImage } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Cart cannot be empty for placing an order" });
    }
    if (!phone) {
      return res.status(400).json({ error: "Customer phone contact is required" });
    }

    // Verify stock availability and compute prices
    const products = db.getProducts();
    let subtotal = 0;
    const verifiedItems: any[] = [];

    for (const orderItem of items) {
      const match = products.find((p) => p.id === orderItem.productId);
      if (!match) {
        return res.status(404).json({ error: `Item with ID ${orderItem.productId} does not exist in our system` });
      }
      if (!match.isAvailable) {
        return res.status(400).json({ error: `${match.name} is currently out of stock or unavailable` });
      }
      if (match.stockQty < orderItem.quantity) {
        return res.status(400).json({
          error: `Insufficient stock for ${match.name}. Available: ${match.stockQty}, Requested: ${orderItem.quantity}`
        });
      }

      // Decrement product inventory
      match.stockQty -= orderItem.quantity;
      subtotal += match.price * orderItem.quantity;

      verifiedItems.push({
        id: match.id,
        name: match.name,
        price: match.price,
        quantity: orderItem.quantity,
        imageUrl: match.imageUrl,
        notes: orderItem.notes || ""
      });
    }

    // Save inventory subtractions
    db.saveProducts(products);

    const systemSettings = db.getSettings();
    const deliveryFee = paymentMethod === "Cash" ? 0 : systemSettings.deliveryFee; // Cash is Pickup / Dine-in
    const totalAmount = subtotal + deliveryFee;
    const orderCode = generateOrderCode();

    const orders = db.getOrders();
    const newId = orders.length > 0 ? Math.max(...orders.map((o) => o.id)) + 1 : 1;

    const newOrder = {
      id: newId,
      userId: req.user.id,
      orderCode,
      subtotalAmount: subtotal,
      deliveryFee,
      totalAmount,
      paymentMethod,
      status: "Pending",
      deliveryAddress: deliveryAddress || "Dine-In/Store Pickup",
      phone,
      notes: notes || "",
      items: verifiedItems,
      createdAt: new Date().toISOString()
    };

    orders.push(newOrder);
    db.saveOrders(orders);

    // Create payment entry if proof uploaded or pending
    if (proofImage || paymentMethod !== "Cash") {
      const payments = db.getPayments();
      payments.push({
        id: payments.length > 0 ? Math.max(...payments.map((p) => p.id)) + 1 : 1,
        orderId: newOrder.id,
        paymentMethod,
        amountPaid: totalAmount,
        proofImage: proofImage || "",
        status: "Unverified",
        createdAt: new Date().toISOString()
      });
      db.savePayments(payments);
    }

    // Trigger instant notification for client
    const notifications = db.getNotifications();
    notifications.push({
      id: notifications.length > 0 ? Math.max(...notifications.map((n) => n.id)) + 1 : 1,
      userId: req.user.id,
      title: "Order Submitted Successfully",
      message: `Your order ${orderCode} in amount of PHP ${totalAmount.toFixed(2)} is pending review.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
    db.saveNotifications(notifications);

    res.status(201).json({
      message: "Order has been placed successfully!",
      order: newOrder
    });
  });

  // GET: Customer Order History
  app.get("/api/orders", authenticateToken, (req: any, res) => {
    const orders = db.getOrders();
    if (req.user.role === "admin") {
      res.json(orders);
    } else {
      const userOrders = orders.filter((o) => o.userId === req.user.id);
      res.json(userOrders);
    }
  });

  // PUT: Update Order Status (Admin or Customer Cancel)
  app.put("/api/orders/:id/status", authenticateToken, (req: any, res) => {
    const targetId = parseInt(req.params.id);
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ error: "A status update value is required" });
    }

    const validStatuses = ["Pending", "Confirmed", "Preparing", "Ready for Pickup", "Completed", "Cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: "Invalid status state" });
    }

    const orders = db.getOrders();
    const oIdx = orders.findIndex((o) => o.id === targetId);

    if (oIdx === -1) {
      return res.status(404).json({ error: "Order details not found" });
    }

    const order = orders[oIdx];

    // Authorize cancellations
    if (req.user.role !== "admin") {
      if (order.userId !== req.user.id) {
        return res.status(403).json({ error: "Access denied. Action prohibited." });
      }
      if (status !== "Cancelled") {
        return res.status(400).json({ error: "Customers can only cancel pending orders." });
      }
      if (order.status !== "Pending") {
        return res.status(400).json({ error: "Only 'Pending' orders can be cancelled by customers." });
      }
    }

    const previousStatus = order.status;
    order.status = status;
    orders[oIdx] = order;
    db.saveOrders(orders);

    // Reset stock counts if order is cancelled
    if (status === "Cancelled" && previousStatus !== "Cancelled") {
      const products = db.getProducts();
      for (const item of order.items) {
        const product = products.find((p) => p.id === item.id);
        if (product) {
          product.stockQty += item.quantity;
        }
      }
      db.saveProducts(products);
    }

    // Post notification logic
    const notifications = db.getNotifications();
    notifications.push({
      id: notifications.length > 0 ? Math.max(...notifications.map((n) => n.id)) + 1 : 1,
      userId: order.userId,
      title: `Order Status: ${status}`,
      message: `Your food court order ${order.orderCode} has been updated to '${status}'.`,
      isRead: false,
      createdAt: new Date().toISOString()
    });
    db.saveNotifications(notifications);

    res.json({
      message: "Order status updated successfully",
      order
    });
  });


  // ==========================================
  // 5. PAYMENT AUDITING SERVICES
  // ==========================================

  // POST: Upload receipt proof of payment
  app.post("/api/payments/upload", authenticateToken, upload.single("proof"), (req: any, res) => {
    const { orderId, base64Proof, reference } = req.body;

    if (!orderId) {
      return res.status(400).json({ error: "OrderId is required to attach proof of payment" });
    }

    const payments = db.getPayments();
    let payment = payments.find((p) => p.orderId === parseInt(orderId));

    // Gather proof media either from multer or direct string payload
    let proofData = "";
    if (req.file) {
      proofData = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;
    } else if (base64Proof) {
      proofData = base64Proof;
    } else {
      return res.status(400).json({ error: "No physical file or base64 data received for uploading" });
    }

    if (payment) {
      payment.proofImage = proofData;
      if (reference) payment.transactionReference = reference;
      payment.status = "Unverified";
      payment.updatedAt = new Date().toISOString();
    } else {
      const orders = db.getOrders();
      const matchedOrder = orders.find((o) => o.id === parseInt(orderId));
      if (!matchedOrder) {
        return res.status(404).json({ error: "Associated order was not found" });
      }

      payment = {
        id: payments.length > 0 ? Math.max(...payments.map((p) => p.id)) + 1 : 1,
        orderId: parseInt(orderId),
        paymentMethod: matchedOrder.paymentMethod,
        amountPaid: matchedOrder.totalAmount,
        proofImage: proofData,
        status: "Unverified",
        transactionReference: reference || "",
        createdAt: new Date().toISOString()
      };
      payments.push(payment);
    }

    db.savePayments(payments);
    res.json({ message: "Proof of payment uploaded successfully. Wait for admin verification.", payment });
  });

  // GET: Fetch Payments List (Admin)
  app.get("/api/payments", authenticateToken, requireAdmin, (req, res) => {
    res.json(db.getPayments());
  });

  // PUT: Verify uploaded payment proof
  app.put("/api/payments/:id/verify", authenticateToken, requireAdmin, (req: any, res) => {
    const paymentId = parseInt(req.params.id);
    const { status, reference } = req.body; // 'Verified' or 'Rejected'

    if (!["Verified", "Rejected"].includes(status)) {
      return res.status(400).json({ error: "Status must be either Verified or Rejected" });
    }

    const payments = db.getPayments();
    const payIdx = payments.findIndex((p) => p.id === paymentId);

    if (payIdx === -1) {
      return res.status(404).json({ error: "Payment verification profile not found" });
    }

    const payment = payments[payIdx];
    payment.status = status;
    payment.verifiedBy = req.user.id;
    payment.verifiedAt = new Date().toISOString();
    if (reference) payment.transactionReference = reference;

    payments[payIdx] = payment;
    db.savePayments(payments);

    // If verified, auto-confirm matching order
    const orders = db.getOrders();
    const orderIdx = orders.findIndex((o) => o.id === payment.orderId);
    if (orderIdx !== -1) {
      const order = orders[orderIdx];
      if (status === "Verified") {
        order.status = "Confirmed";
        orders[orderIdx] = order;
        db.saveOrders(orders);

        // Notify client
        const notifications = db.getNotifications();
        notifications.push({
          id: notifications.length > 0 ? Math.max(...notifications.map((n) => n.id)) + 1 : 1,
          userId: order.userId,
          title: "Payment Verified",
          message: `Awesome! Your payment for order ${order.orderCode} has been verified. Preparing your meal.`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
        db.saveNotifications(notifications);
      } else {
        // Trigger notification about payment issues
        const notifications = db.getNotifications();
        notifications.push({
          id: notifications.length > 0 ? Math.max(...notifications.map((n) => n.id)) + 1 : 1,
          userId: order.userId,
          title: "Payment Issue Detected",
          message: `The receipt for ${order.orderCode} was declined. Re-upload or settle with cash/on-delivery.`,
          isRead: false,
          createdAt: new Date().toISOString()
        });
        db.saveNotifications(notifications);
      }
    }

    res.json({ message: "Verify status successfully registered", payment });
  });


  // ==========================================
  // 6. NOTIFICATIONS DISPATCH
  // ==========================================

  // GET: Customer notifications
  app.get("/api/notifications", authenticateToken, (req: any, res) => {
    const list = db.getNotifications().filter((n) => n.userId === req.user.id);
    res.json(list.reverse()); // latest first
  });

  // PUT: Mark single notification as read
  app.put("/api/notifications/:id/read", authenticateToken, (req: any, res) => {
    const notifId = parseInt(req.params.id);
    const notifications = db.getNotifications();
    const nIdx = notifications.findIndex((n) => n.id === notifId && n.userId === req.user.id);

    if (nIdx !== -1) {
      notifications[nIdx].isRead = true;
      db.saveNotifications(notifications);
    }
    res.json({ status: "ok" });
  });


  // ==========================================
  // 7. ANALYTICS & STATS (ADMIN REPORTS)
  // ==========================================
  app.get("/api/reports/sales-summary", authenticateToken, requireAdmin, (req, res) => {
    const orders = db.getOrders();
    const completedOrders = orders.filter((o) => o.status === "Completed");

    // Compute basic analytics metrics
    const totalSales = completedOrders.reduce((acc, o) => acc + o.totalAmount, 0);
    const totalOrdersCount = orders.length;
    const pendingCount = orders.filter((o) => o.status === "Pending").length;
    const confirmedCount = orders.filter((o) => o.status === "Confirmed").length;
    const cancelledCount = orders.filter((o) => o.status === "Cancelled").length;

    // Best Sellers counter
    const mealRankMap: { [key: string]: { name: string; qty: number; revenue: number } } = {};
    for (const o of completedOrders) {
      for (const item of o.items) {
        if (!mealRankMap[item.id]) {
          mealRankMap[item.id] = { name: item.name, qty: 0, revenue: 0 };
        }
        mealRankMap[item.id].qty += item.quantity;
        mealRankMap[item.id].revenue += item.price * item.quantity;
      }
    }
    const bestSellers = Object.values(mealRankMap).sort((a, b) => b.qty - a.qty).slice(0, 5);

    // Map weekly revenue projections
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dailyBreakdown = days.map((day) => ({ dayName: day, amount: 0 }));

    for (const o of completedOrders) {
      const date = new Date(o.createdAt);
      const dayIndex = date.getDay();
      if (dayIndex >= 0 && dayIndex < 7) {
        dailyBreakdown[dayIndex].amount += o.totalAmount;
      }
    }

    res.json({
      totalSales,
      totalOrdersCount,
      pendingCount,
      confirmedCount,
      cancelledCount,
      bestSellers,
      dailyBreakdown,
      allOrdersSample: orders.slice(-10).reverse()
    });
  });


  // ==========================================
  // 8. STORE SETTINGS
  // ==========================================
  app.get("/api/settings", (req, res) => {
    res.json(db.getSettings());
  });

  app.put("/api/settings", authenticateToken, requireAdmin, (req, res) => {
    const { businessName, logoUrl, deliveryFee, phone, address, gcashQr, mayaQr } = req.body;
    const settings = db.getSettings();

    if (businessName) settings.businessName = businessName;
    if (logoUrl) settings.logoUrl = logoUrl;
    if (deliveryFee !== undefined) settings.deliveryFee = parseFloat(deliveryFee);
    if (phone) settings.phone = phone;
    if (address) settings.address = address;
    if (gcashQr) settings.gcashQr = gcashQr;
    if (mayaQr) settings.mayaQr = mayaQr;

    db.saveSettings(settings);
    res.json({ message: "Store settings updated successfully", settings });
  });

  // ==========================================
  // 9. VITE DEV OR PRODUCTION STATIC SERVER
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server loaded as Express middleware");
  } else {
    // Serve generated logo / local assets in production too
    app.use("/src/assets", express.static(path.join(process.cwd(), "src/assets")));
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Kayle Food Crave Express server running on: http://localhost:${PORT}`);
    console.log(`Local network URL: http://127.0.0.1:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Critical server system failure:", error);
});
