import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { ChevronRight, Star, ShoppingBag, ShieldCheck, Truck, Clock, ArrowRight } from "lucide-react";
import { Product, Category } from "../types";

export function LandingPage() {
  const { addToCart, showToast, settings } = useApp();
  const [categories, setCategories] = useState<Category[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [slideIdx, setSlideIdx] = useState(0);

  const heroSlides = [
    {
      title: "Sizzling Hot Taste of Manila",
      subtitle: "Taste the culinary legend of our signature Pork Sisig served in cast iron platters.",
      image: "https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&auto=format&fit=crop&q=80",
      cta: "Order Sizzling Tray",
      link: "/menu?category=Sizzling%20Plates"
    },
    {
      title: "Traditional Filipino Comfort",
      subtitle: "Slow-stewed Beef Kare-Kare cooked in authentic savory peanut pastes.",
      image: "https://images.unsplash.com/photo-1626132647523-66f5bf380027?w=1200&auto=format&fit=crop&q=80",
      cta: "Browse Classics",
      link: "/menu?category=Filipino%20Classics"
    },
    {
      title: "Special Summer Coolers",
      subtitle: "Velvety Leche Flan and Sago't Gulaman mixed to perfect chill.",
      image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=1200&auto=format&fit=crop&q=80",
      cta: "Explore Cool Desserts",
      link: "/menu?category=Sweets%20%26%20Desserts"
    }
  ];

  useEffect(() => {
    // Auto slide hero banner
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % heroSlides.length);
    }, 6000);

    // Load list components
    fetch("/api/categories")
      .then((res) => res.json())
      .then((data) => setCategories(data.slice(0, 4)))
      .catch((e) => console.error(e));

    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setFeaturedProducts(data.slice(0, 4)))
      .catch((e) => console.error(e));

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="w-full">
      
      {/* 1. Dynamic Hero Banner Slider */}
      <section className="relative h-[65vh] w-full overflow-hidden bg-gray-950">
        {heroSlides.map((slide, idx) => (
          <div
            key={idx}
            className={`absolute inset-0 w-full h-full transition-opacity duration-1000 ease-in-out ${
              idx === slideIdx ? "opacity-100 z-10" : "opacity-0 z-0"
            }`}
          >
            {/* Visual background image with gradient masks for readability */}
            <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-950/50 to-transparent z-10" />
            <img
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover scale-105"
            />
            {/* Text Contents */}
            <div className="absolute inset-x-0 bottom-0 top-0 z-20 flex flex-col justify-center px-6 md:px-16 lg:px-24 text-white max-w-2xl">
              <span className="text-amber-500 uppercase tracking-widest text-xs font-bold mb-3">
                Featured Specialty
              </span>
              <h1 className="text-3xl md:text-5xl font-black md:leading-tight tracking-tight drop-shadow-md">
                {slide.title}
              </h1>
              <p className="text-sm md:text-lg text-gray-200 mt-4 leading-relaxed">
                {slide.subtitle}
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link
                  to={slide.link}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-orange-500/10 cursor-pointer"
                >
                  {slide.cta}
                </Link>
                <Link
                  to="/menu"
                  className="px-6 py-3 bg-white/10 hover:bg-white/15 backdrop-blur-sm border border-white/20 hover:border-white/30 text-white font-bold rounded-xl transition-all cursor-pointer"
                >
                  Full Menu
                </Link>
              </div>
            </div>
          </div>
        ))}

        {/* Sliders manual indicators */}
        <div className="absolute bottom-6 right-6 z-20 flex gap-2">
          {heroSlides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setSlideIdx(idx)}
              className={`w-3 h-3 rounded-full cursor-pointer transition-all ${
                idx === slideIdx ? "bg-orange-500 scale-125" : "bg-white/40 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </section>

      {/* 2. Selling Pillars */}
      <section className="bg-white py-12 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50/50 transition-all">
            <div className="p-3 bg-orange-50 text-orange-600 rounded-2xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-gray-900">Highest Quality Ingredients</h4>
              <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                Every stall complies with state sanitary rankings, cooking fresh every single morning.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50/50 transition-all">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-gray-900">Swift Food Court Pickup</h4>
              <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                Pick up immediately upon receiving our 'Ready for Pickup' SMS or live tracker alert.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50/50 transition-all">
            <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-lg font-bold text-gray-900">E-Wallet Proof Options</h4>
              <p className="text-sm text-gray-500 mt-1 leading-relaxed">
                Dine-in with GCash, PayMaya, or cash transactions validated digitally by cashiers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Categories Preview */}
      <section className="py-16 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex justify-between items-baseline mb-10">
            <div>
              <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider">
                Explore Flavors
              </span>
              <h2 className="text-2xl md:text-3xl font-black text-gray-900 mt-1">
                Browse Stalls & Categories
              </h2>
            </div>
            <Link
              to="/menu"
              className="text-sm text-orange-600 hover:text-orange-700 font-bold flex items-center gap-1 group"
            >
              See all items
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/menu?category=${encodeURIComponent(cat.name)}`}
                className="group relative h-40 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-gray-100 cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-gray-950/40 to-transparent z-10" />
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 z-20 text-white">
                  <h3 className="font-bold text-base md:text-lg group-hover:text-orange-400 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-[11px] text-gray-300 mt-0.5 line-clamp-1">
                    {cat.description || "Fresh specialty dishes ready"}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Featured Meals grid */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider">
              Crowd Favorites
            </span>
            <h2 className="text-3xl font-black text-gray-900 mt-1">
              Top Best-Selling Plates
            </h2>
            <p className="text-gray-500 text-sm max-w-sm mx-auto mt-2">
              Freshly cooked, highly praised, and guaranteed delicious.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((prod) => (
              <div
                key={prod.id}
                className="group flex flex-col bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-lg hover:border-orange-100 transition-all overflow-hidden"
              >
                {/* Visual Area */}
                <div className="relative h-48 bg-gray-100 overflow-hidden">
                  <img
                    src={prod.imageUrl}
                    alt={prod.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  {!prod.isAvailable || prod.stockQty <= 0 ? (
                    <div className="absolute top-3 left-3 px-3 py-1 bg-rose-600/90 text-white text-[10px] font-bold rounded-full uppercase tracking-wider backdrop-blur-sm">
                      OUT OF STOCK
                    </div>
                  ) : null}
                  <div className="absolute bottom-3 right-3 px-3 py-1 bg-white/90 text-orange-600 text-sm font-black rounded-lg shadow-sm backdrop-blur-sm">
                    ₱{prod.price.toFixed(2)}
                  </div>
                </div>

                {/* Details layout */}
                <div className="flex-1 p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-gray-900 group-hover:text-orange-600 transition-colors line-clamp-1">
                      {prod.name}
                    </h3>
                    <p className="text-xs text-gray-500 mt-1 lines-clamp-2 leading-relaxed">
                      {prod.description || "No description provided."}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-gray-55 flex items-center justify-between">
                    <span className="text-[11px] font-semibold text-gray-400">
                      Stock: {prod.stockQty} left
                    </span>
                    <button
                      disabled={!prod.isAvailable || prod.stockQty <= 0}
                      onClick={() => addToCart(prod, 1)}
                      className={`text-xs px-4 py-2 font-bold rounded-xl transition-all select-none cursor-pointer ${
                        prod.isAvailable && prod.stockQty > 0
                          ? "bg-orange-500 hover:bg-orange-600 text-white shadow-sm"
                          : "bg-gray-100 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      Add to Tray
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/menu"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-gray-900 text-white hover:bg-orange-500 font-bold rounded-xl transition-all shadow-md cursor-pointer text-sm"
            >
              Browse Complete Food Court Menu
              <ArrowRight className="w-4.5 h-4.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Testimonials page section */}
      <section className="py-16 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider">
              Reviews
            </span>
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 mt-1">
              What Our Diners Say
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex gap-1 text-amber-500 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-gray-600 leading-relaxed italic">
                "Kayle Food Crave's Pork Sisig tastes exactly like native Pampanga style. It's sizzling, crispy, and ordering through the app gets my tray ready in minutes!"
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div className="w-9 h-9 bg-orange-100 text-orange-600 font-black rounded-full flex items-center justify-center text-xs">
                  MT
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-xs">Mark Tolentino</h4>
                  <span className="text-[10px] text-gray-400">Regular Customer, Manila</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex gap-1 text-amber-500 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-gray-600 leading-relaxed italic">
                "No more queuing up during the lunch rush block. I just register on my mobile, select Beef Kare-Kare, upload my GCash QR payment proof, and go pick it up."
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div className="w-9 h-9 bg-orange-100 text-orange-600 font-black rounded-full flex items-center justify-center text-xs">
                  CP
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-xs">Christine Pascual</h4>
                  <span className="text-[10px] text-gray-400">QC Medical Worker</span>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <div className="flex gap-1 text-amber-500 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm text-gray-600 leading-relaxed italic">
                "The admin analytics report saves me hours. I can see top-selling foods and stock parameters right away. Kayle has transformed our food court business operations!"
              </p>
              <div className="mt-6 flex items-center gap-3">
                <div className="w-9 h-9 bg-orange-100 text-orange-600 font-black rounded-full flex items-center justify-center text-xs">
                  KA
                </div>
                <div>
                  <h4 className="font-bold text-gray-900 text-xs">Kayle Almeda</h4>
                  <span className="text-[10px] text-gray-400">Owner & Administrator</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Footer section */}
      <footer className="bg-gray-900 pt-16 pb-8 text-gray-400">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-12 pb-12 border-b border-gray-800">
          <div>
            <h3 className="text-white font-black text-lg uppercase tracking-wider">
              {settings?.businessName || "Kayle Food Crave"}
            </h3>
            <p className="text-xs text-gray-400 mt-4 leading-relaxed">
              Leading modern online ordering platform for premium local food court stalls in Metropolitan Manila.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase text-white tracking-widest mb-4">Stalls</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link to="/menu?category=Sizzling%20Plates" className="hover:text-white transition-colors">
                  Sizzling Grills
                </Link>
              </li>
              <li>
                <Link to="/menu?category=Filipino%20Classics" className="hover:text-white transition-colors">
                  Traditional Classics
                </Link>
              </li>
              <li>
                <Link to="/menu?category=Sweets%20%26%20Desserts" className="hover:text-white transition-colors">
                  Sweet Coolers & Desserts
                </Link>
              </li>
              <li>
                <Link to="/menu?category=Drinks%20%26%20Coolers" className="hover:text-white transition-colors">
                  Specialty Blends
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase text-white tracking-widest mb-4">Location & Contacts</h4>
            <ul className="space-y-2 text-xs">
              <li className="leading-relaxed">
                {settings?.address || "Pob. District II, Silago"}
              </li>
              <li className="leading-relaxed font-mono">
                {settings?.phone || "Smart: 09120395575 | Globe: 09279624357"}
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase text-white tracking-widest mb-4">Stall Hours</h4>
            <ul className="space-y-1 text-xs text-gray-400">
              <li>Monday - Friday: 10:00 AM - 9:00 PM</li>
              <li>Saturday - Sunday: 10:00 AM - 10:00 PM</li>
              <li className="pt-2">
                <span className="inline-block px-2 py-0.5 bg-emerald-950 text-emerald-400 font-bold rounded text-[9px] uppercase tracking-wider">
                  Open Now
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 pt-8 flex flex-col md:flex-row justify-between items-center text-xs">
          <span>&copy; {new Date().getFullYear()} {settings?.businessName || "Kayle Food Crave"} Inc. All rights reserved.</span>
          <div className="flex gap-4 mt-4 md:mt-0">
            <span className="hover:text-white transition-colors">Data Privacy Act compliant</span>
            <span className="hover:text-white transition-colors">Terms of Service</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
