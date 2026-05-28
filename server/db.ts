import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

const DATA_FILE = path.join(process.cwd(), "server_data.json");

export interface DatabaseState {
  users: any[];
  categories: any[];
  products: any[];
  orders: any[];
  payments: any[];
  notifications: any[];
  settings: {
    businessName: string;
    logoUrl: string;
    deliveryFee: number;
    phone: string;
    address: string;
    gcashQr: string;
    mayaQr: string;
  };
}

// Default initial state
const getInitialState = (): DatabaseState => {
  // Passwords: "admin123" and "customer123" hashed using bcryptjs
  const salt = bcrypt.genSaltSync(10);
  const hashedAdminPassword = bcrypt.hashSync("admin123", salt);
  const hashedCustomerPassword = bcrypt.hashSync("customer123", salt);

  return {
    users: [
      {
        id: 1,
        name: "Kayle Admin Manager",
        email: "admin@kaylefoodcourt.com",
        password: hashedAdminPassword,
        phone: "+63 917 123 4567",
        address: "Unit 102, Kayle Food Court Terminal, Manila",
        role: "admin",
        status: "active",
        createdAt: new Date().toISOString()
      },
      {
        id: 2,
        name: "Juan Dela Cruz",
        email: "customer@kaylefoodcourt.com",
        password: hashedCustomerPassword,
        phone: "+63 918 765 4321",
        address: "Apt 4B Green Residences, Taft Avenue, Malate, Manila",
        role: "customer",
        status: "active",
        createdAt: new Date().toISOString()
      }
    ],
    categories: [
      {
        id: 1,
        name: "Sizzling Plates",
        description: "Sizzling hot local delights served on cast iron platters with savory gravy",
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: 2,
        name: "Filipino Classics",
        description: "Hearty and comforting home-style traditional Filipino stews and platters",
        imageUrl: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: 3,
        name: "Sweets & Desserts",
        description: "Delectable cool desserts, shaved ice treats, and velvety rich custards",
        imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: 4,
        name: "Drinks & Coolers",
        description: "Refreshing ice-cold specialty drinks and native visual citrus coolers",
        imageUrl: "https://images.unsplash.com/photo-1497534446932-c925b458314e?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: 5,
        name: "Local Snacks",
        description: "Delicious traditional afternoon street bites and pinoy merienda favorites",
        imageUrl: "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: 6,
        name: "Combo Meals",
        description: "Value-packed meals pairing main entrees with rice, egg, and refreshing coolers",
        imageUrl: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&auto=format&fit=crop&q=80"
      },
      {
        id: 7,
        name: "Java Rice Treats",
        description: "Tasty savory toppings served with golden-yellow garlic java rice",
        imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80"
      }
    ],
    products: [
      {
        id: 1,
        categoryId: 1,
        name: "Sizzling Pork Sisig",
        description: "Stir-fried minced pork cheek and ears seasoned with calamansi, dynamic onions, and green chilies. Served with a fresh raw egg to mix in on a scorching platter.",
        price: 120.00,
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 45
      },
      {
        id: 2,
        categoryId: 1,
        name: "Sizzling Beef Bulalo",
        description: "Slow-rendered tender beef shank and flavorful bone marrow drenched in thick garlic mushroom gravy on a sizzling hot iron plate.",
        price: 230.00,
        imageUrl: "https://images.unsplash.com/photo-1546964124-0cce460f38ef?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 15
      },
      {
        id: 3,
        categoryId: 2,
        name: "Classic Chicken Adobo",
        description: "Hearty chicken thighs marinated in a savory-tangy blend of soy sauce, cane vinegar, minced garlic, cracked peppercorns, and premium bay leaves.",
        price: 85.00,
        imageUrl: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 50
      },
      {
        id: 4,
        categoryId: 2,
        name: "Beef Kare-Kare",
        description: "Juicy beef tripe and brisket slow-boiled in a savory, thick peanut sauce with native eggplant, crisp string beans, and tender pechay. Served with home-made bagoong (shrimp paste).",
        price: 100.00,
        imageUrl: "https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 20
      },
      {
        id: 5,
        categoryId: 3,
        name: "Special Halo-Halo",
        description: "Authentic refreshing dessert composed of sweetened tropical beans, coconut jellies, ube halaya, rich leche flan, sago pearls, topped with crispy toasted pinipig and a generous scoop of artisanal ube ice cream.",
        price: 75.00,
        imageUrl: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 30
      },
      {
        id: 6,
        categoryId: 3,
        name: "Creamy Leche Flan",
        description: "A silky-smooth, melt-in-your-mouth caramelized egg custard steamed to rich perfection and topped with golden sugar syrup.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1541795795328-f073b763494e?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 25
      },
      {
        id: 7,
        categoryId: 4,
        name: "Calamansi Honey Cooler",
        description: "Ice-cold local calamansi juice extract, cold-infused with organic mountain honey and topped with fresh citrus slices.",
        price: 35.00,
        imageUrl: "https://images.unsplash.com/photo-1497534446932-c925b458314e?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 80
      },
      {
        id: 8,
        categoryId: 4,
        name: "Classic Sago't Gulaman",
        description: "Traditional refreshing beverage made of brown sugar syrup (arnibal), chewy tapioca pearls (sago), and dark grass jelly cubes (gulaman). Served with ice.",
        price: 45.00,
        imageUrl: "https://images.unsplash.com/photo-1541658016709-82535e94bc69?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 120
      },
      {
        id: 9,
        categoryId: 5,
        name: "Crispy Pork Shanghai",
        description: "Crispy fried golden egg rolls filled with savory seasoned minced pork and fresh vegetables, served with sweet & sour dip.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 85
      },
      {
        id: 10,
        categoryId: 5,
        name: "Sweet Caramel Banana Cue",
        description: "Deep-fried cardava bananas coated in caramelized brown sugar and skewered on native bamboo sticks.",
        price: 35.00,
        imageUrl: "https://images.unsplash.com/photo-1543339308-43e59d6b73a6?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 60
      },
      {
        id: 11,
        categoryId: 5,
        name: "Caramel Turon with Langka",
        description: "Crispy banana roll wrapped with sweet ripe jackfruit (langka), fried to a crunchy golden brown caramel glaze.",
        price: 40.00,
        imageUrl: "https://images.unsplash.com/photo-1506084868230-bb9d95c24759?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 60
      },
      {
        id: 12,
        categoryId: 5,
        name: "Crispy Tokwa't Baboy",
        description: "Deep-fried crispy bean curd cubes and tender pork ears seasoned to perfection in a tangy soy-vinegar calamansi sauce.",
        price: 65.00,
        imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 40
      },
      {
        id: 13,
        categoryId: 6,
        name: "Sizzling Sisig rice Combo",
        description: "Our signature sizzling pork sisig served with steaming white rice, a fried sunny-side egg, and a standard citrus cooler.",
        price: 150.00,
        imageUrl: "https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 35
      },
      {
        id: 14,
        categoryId: 6,
        name: "Chicken Adobo Garlic Combo",
        description: "Hearty chicken adobo piece on savory adobo sauce served with aromatic garlic fried rice and a sunny egg.",
        price: 120.00,
        imageUrl: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 40
      },
      {
        id: 15,
        categoryId: 6,
        name: "Beef Kare-Kare Bowls Combo",
        description: "Traditional peanut-stewed beef kare-kare served with steaming white rice, local shrimp paste (bagoong), and a cooler.",
        price: 145.00,
        imageUrl: "https://images.unsplash.com/photo-1608897013039-887f21d8c804?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 20
      },
      {
        id: 16,
        categoryId: 4,
        name: "Sweet Melon Cantaloupe Chiller",
        description: "Traditional Pinoy street-style sweet shredded cantaloupe melon juice served with crushed ice.",
        price: 35.00,
        imageUrl: "https://images.unsplash.com/photo-1525252585461-04db1eb84625?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 90
      },
      {
        id: 17,
        categoryId: 4,
        name: "Mango Tapioca Jelly cooler",
        description: "Silky mango puree blended with fresh milk, sweetened tapioca pearls, and soft mango visual cubes.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 75
      },
      {
        id: 18,
        categoryId: 7,
        name: "Siomai with Java Rice",
        description: "Premium pork siomai steamed to savory perfection, served over garlic butter java rice with signature soy-chili dip.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 75
      },
      {
        id: 19,
        categoryId: 7,
        name: "Chicken Poppers with Java Rice",
        description: "Crispy golden bite-sized chicken poppers served on a bed of warm garlic java rice.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1562967914-608f82629710?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 80
      },
      {
        id: 20,
        categoryId: 7,
        name: "Chicken Nuggets with Java Rice",
        description: "Crispy tender chicken nuggets on aromatic garlic-fused java rice with standard sweet & sour dip.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1569058242253-92a9c755a0ec?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 65
      },
      {
        id: 21,
        categoryId: 7,
        name: "Hotdog Bits with Java Rice",
        description: "Flavorful hotdog slices fried to plumpness and paired with warm native java rice.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1541248421-2e6f48866e4a?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 60
      },
      {
        id: 22,
        categoryId: 7,
        name: "Sausage Bacon Wrap with Java Rice",
        description: "Premium bacon-wrapped sausage links fried and served over tasty golden-yellow java rice.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1541248421-2e6f48866e4a?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 55
      },
      {
        id: 23,
        categoryId: 7,
        name: "Shanghai with Java Rice",
        description: "Crispy fried golden egg rolls filled with savory seasoned minced pork, served on a bed of yellow java rice.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 70
      },
      {
        id: 24,
        categoryId: 6,
        name: "Combo P80 (16oz Float, Fries, Burger)",
        description: "Value meal featuring an ice-cold 16oz ice cream soda float, golden crispy potato fries, and our signature grilled cheese burger.",
        price: 80.00,
        imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 50
      },
      {
        id: 25,
        categoryId: 6,
        name: "Combo P100 (22oz Float, Fries, Burger)",
        description: "Mega value combo pairing a giant 22oz ice-cream soda float, crispy potato solo fries, and a cheese burger.",
        price: 100.00,
        imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 45
      },
      {
        id: 26,
        categoryId: 6,
        name: "Fries + Juice Street Combo",
        description: "Crispy salted potato fries paired with a refreshing ice-cold local fruit palamig juice.",
        price: 40.00,
        imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 60
      },
      {
        id: 27,
        categoryId: 6,
        name: "Fries + Hotdog + Juice Street Combo",
        description: "Plump red tender hotdog, golden crispy fries, and a refreshing cup of juice.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 40
      },
      {
        id: 28,
        categoryId: 6,
        name: "Fries + Cheese Sticks + Juice Street Combo",
        description: "Crispy deep-fried cheese sticks paired with golden potato fries and a cold fruit juice.",
        price: 45.00,
        imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 40
      },
      {
        id: 29,
        categoryId: 6,
        name: "Fries + Shanghai + Juice Street Combo",
        description: "Crispy lumpia shanghai pork egg rolls with golden potato fries and refreshing juice.",
        price: 55.00,
        imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 45
      },
      {
        id: 30,
        categoryId: 6,
        name: "Fries & Burger Combo",
        description: "Standard pan-grilled hamburger paired with crispy golden potato fries.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 80
      },
      {
        id: 31,
        categoryId: 6,
        name: "Burger & Small Shake Combo",
        description: "Juicy regular burger paired with a delicious, frosty 12oz sweet milkshake.",
        price: 55.00,
        imageUrl: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 70
      },
      {
        id: 32,
        categoryId: 5,
        name: "Buy 1 Take 1 Burger",
        description: "Super budget friendly buy-one-take-one regular hamburgers in toasted buns.",
        price: 30.00,
        imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 100
      },
      {
        id: 33,
        categoryId: 5,
        name: "Regular Hamburger",
        description: "Standard juicy pan-grilled hamburger sandwich with cream burger dressing.",
        price: 30.00,
        imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 110
      },
      {
        id: 34,
        categoryId: 5,
        name: "Hamburger with Cheese",
        description: "Savory pan-grilled burger patty topped with a thick melting cheddar cheese slice.",
        price: 40.00,
        imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 90
      },
      {
        id: 35,
        categoryId: 5,
        name: "Crispy Potato Fries (Small)",
        description: "Freshly fried golden potato fries lightly salted, perfect starter portion.",
        price: 20.00,
        imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 120
      },
      {
        id: 36,
        categoryId: 5,
        name: "Crispy Potato Fries (Large)",
        description: "Massive sharing portion of our favorite salted golden-crisp potato fries.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 85
      },
      {
        id: 37,
        categoryId: 5,
        name: "Street Food Fishball Basket (20 pcs)",
        description: "Classic street food fried fishballs served with our savory signature brown sweet & spicy sauce.",
        price: 20.00,
        imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 150
      },
      {
        id: 38,
        categoryId: 5,
        name: "Street Food Crispy Kikiam (5 pcs)",
        description: "Deep-fried seasoned savory kikiam rolls served with sweet & sour street dipping sauce.",
        price: 20.00,
        imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 130
      },
      {
        id: 39,
        categoryId: 5,
        name: "Street Style Tempura (3 pcs)",
        description: "Street-style golden flour-coated flat tempura pieces fried crunchy.",
        price: 20.00,
        imageUrl: "https://images.unsplash.com/photo-1512058564366-18510be2db19?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 140
      },
      {
        id: 40,
        categoryId: 5,
        name: "Crispy Fried Siomai (4 pcs)",
        description: "Pork siomai dumplings fried to golden crunchiness, served with sweet soy chili garlic dip.",
        price: 20.00,
        imageUrl: "https://images.unsplash.com/photo-1563245372-f21724e3856d?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 120
      },
      {
        id: 41,
        categoryId: 4,
        name: "Royal Strawberry Shake (Small)",
        description: "Creamy, fruit-flavored sweet strawberry milkshake in a standard 12oz cup.",
        price: 40.00,
        imageUrl: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 80
      },
      {
        id: 42,
        categoryId: 4,
        name: "Cacao Chocolate Shake (Medium)",
        description: "Perfect icy cocoa milkshake blended to thick chocolatey goodness in a 16oz cup.",
        price: 50.00,
        imageUrl: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 95
      },
      {
        id: 43,
        categoryId: 4,
        name: "Cookies & Cream Shake (Large)",
        description: "Super-sized 22oz milkshake blended with real sandwich cream cookies and topped with whipped cream.",
        price: 60.00,
        imageUrl: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 85
      },
      {
        id: 44,
        categoryId: 4,
        name: "Red Sweet Iced Tea",
        description: "Classic sweet house-blend red iced tea served with refreshing ice slices.",
        price: 20.00,
        imageUrl: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 150
      },
      {
        id: 45,
        categoryId: 4,
        name: "Carbonated Softdrinks",
        description: "Ice-cold canned carbonated soda select (Coke, Sprite, or Royal).",
        price: 25.00,
        imageUrl: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 200
      },
      {
        id: 46,
        categoryId: 4,
        name: "Pinoy Melon Palamig",
        description: "Refreshingly sweet shredded cantaloupe street style melon chiller with crushed ice.",
        price: 20.00,
        imageUrl: "https://images.unsplash.com/photo-1525252585461-04db1eb84625?w=600&auto=format&fit=crop&q=80",
        isAvailable: true,
        stockQty: 120
      }
    ],
    orders: [],
    payments: [],
    notifications: [],
    settings: {
      businessName: "Kayle Food Crave",
      logoUrl: "/src/assets/images/kayle_food_crave_logo_1779928681499.png",
      deliveryFee: 49.00,
      phone: "Smart: 09120395575 | Globe: 09279624357",
      address: "Pob. District II, Silago",
      // Fake QRs for interactive checkout flow
      gcashQr: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80",
      mayaQr: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&auto=format&fit=crop&q=80"
    }
  };
};

export class Database {
  private data: DatabaseState;

  constructor() {
    this.data = this.load();
  }

  // Load from disk, fallback to default
  private load(): DatabaseState {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const raw = fs.readFileSync(DATA_FILE, "utf-8");
        return JSON.parse(raw);
      }
    } catch (err) {
      console.error("Error reading db from disk:", err);
    }
    const def = getInitialState();
    this.save(def);
    return def;
  }

  // Persist to disk
  private save(state: DatabaseState): void {
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), "utf-8");
    } catch (err) {
      console.error("Error saving db to disk:", err);
    }
  }

  // Reload dynamically to fetch modifications from concurrent threads
  private reload() {
    this.data = this.load();
  }

  // --- USERS ---
  public getUsers() {
    this.reload();
    return this.data.users;
  }

  public saveUsers(users: any[]) {
    this.data.users = users;
    this.save(this.data);
  }

  public getUserById(id: number) {
    return this.getUsers().find((u) => u.id === id);
  }

  public getUserByEmail(email: string) {
    return this.getUsers().find((u) => u.email.toLowerCase() === email.toLowerCase());
  }

  // --- CATEGORIES ---
  public getCategories() {
    this.reload();
    return this.data.categories;
  }

  public saveCategories(categories: any[]) {
    this.data.categories = categories;
    this.save(this.data);
  }

  // --- PRODUCTS ---
  public getProducts() {
    this.reload();
    return this.data.products;
  }

  public saveProducts(products: any[]) {
    this.data.products = products;
    this.save(this.data);
  }

  // --- ORDERS ---
  public getOrders() {
    this.reload();
    return this.data.orders;
  }

  public saveOrders(orders: any[]) {
    this.data.orders = orders;
    this.save(this.data);
  }

  // --- PAYMENTS ---
  public getPayments() {
    this.reload();
    return this.data.payments;
  }

  public savePayments(payments: any[]) {
    this.data.payments = payments;
    this.save(this.data);
  }

  // --- NOTIFICATIONS ---
  public getNotifications() {
    this.reload();
    return this.data.notifications;
  }

  public saveNotifications(notifications: any[]) {
    this.data.notifications = notifications;
    this.save(this.data);
  }

  // --- SETTINGS ---
  public getSettings() {
    this.reload();
    return this.data.settings;
  }

  public saveSettings(settings: any) {
    this.data.settings = settings;
    this.save(this.data);
  }
}

export const db = new Database();
