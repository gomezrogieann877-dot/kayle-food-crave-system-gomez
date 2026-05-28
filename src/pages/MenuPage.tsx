import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { Search, SlidersHorizontal, Check, Plus, Minus, ArrowUpDown, X, MessageSquareCode } from "lucide-react";
import { Product, Category } from "../types";

export function MenuPage() {
  const { addToCart } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  // Core Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("default");

  // Selected Product for Details Modal
  const [activeItem, setActiveItem] = useState<Product | null>(null);
  const [modalQty, setModalQty] = useState(1);
  const [modalNotes, setModalNotes] = useState("");

  // Sync with Category URL queries
  useEffect(() => {
    const categoryQuery = searchParams.get("category");
    if (categoryQuery) {
      setSelectedCategory(categoryQuery);
    }
  }, [searchParams]);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch("/api/categories").then((r) => r.json()),
      fetch("/api/products").then((r) => r.json())
    ])
      .then(([cats, prods]) => {
        setCategories(cats);
        setProducts(prods);
        setLoading(false);
      })
      .catch((e) => {
        console.error("Failed loading food catalogues", e);
        setLoading(false);
      });
  }, []);

  // Filter & Sort Logic
  const filteredProducts = products.filter((prod) => {
    const matchesSearch =
      prod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (prod.description && prod.description.toLowerCase().includes(searchTerm.toLowerCase()));

    if (selectedCategory === "All") {
      return matchesSearch;
    } else {
      const parentCat = categories.find((c) => c.name === selectedCategory);
      return matchesSearch && parentCat && prod.categoryId === parentCat.id;
    }
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === "price_asc") {
      return a.price - b.price;
    } else if (sortBy === "price_desc") {
      return b.price - a.price;
    } else if (sortBy === "stock_asc") {
      return a.stockQty - b.stockQty; // Popularity estimation by low stock/scarcity
    }
    return 0; // default initial setting
  });

  const handleOpenDetails = (prod: Product) => {
    setActiveItem(prod);
    setModalQty(1);
    setModalNotes("");
  };

  const handleConfirmAdd = () => {
    if (activeItem) {
      addToCart(activeItem, modalQty, modalNotes);
      setActiveItem(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      
      {/* Page Header */}
      <div className="mb-10 text-center md:text-left">
        <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider">
          STALL DIRECTORY
        </span>
        <h1 className="text-3xl font-black text-gray-950 mt-1">
          Explore Our Menu Specialty Stalls
        </h1>
        <p className="text-sm text-gray-400 mt-1">
          Order signature sizzling combos, classic Filipino viands, and refreshing coolers.
        </p>
      </div>

      {/* Control Panel: Search & Filters */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col md:flex-row gap-5 items-center justify-between mb-8">
        
        {/* Keyword Search */}
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4.5 h-4.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search sizzling sisig, halo-halo, coolers..."
            className="w-full pl-11 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 focus:border-orange-500 focus:bg-white text-sm rounded-xl transition-all outline-none"
          />
        </div>

        {/* Sorting Dropdown */}
        <div className="flex gap-4 w-full md:w-auto self-stretch md:self-auto">
          <div className="relative flex-1 md:w-56">
            <ArrowUpDown className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-gray-50/50 border border-gray-200 focus:border-orange-500 text-xs font-semibold text-gray-700 rounded-xl transition-all outline-none appearance-none cursor-pointer"
            >
              <option value="default">Default Sorting</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="stock_asc">Popularity (High Demand)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Horizontal Scrolling Bar */}
      <div className="mb-10 overflow-x-auto scrollbar-none flex gap-3 pb-2 select-none">
        <button
          onClick={() => {
            setSelectedCategory("All");
            setSearchParams({});
          }}
          className={`px-5 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all border cursor-pointer ${
            selectedCategory === "All"
              ? "bg-gray-900 border-gray-900 text-white shadow-sm"
              : "bg-white border-gray-25 text-gray-500 hover:text-gray-900 hover:bg-gray-50"
          }`}
        >
          All Offerings
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => {
              setSelectedCategory(cat.name);
              setSearchParams({ category: cat.name });
            }}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs whitespace-nowrap transition-all border cursor-pointer ${
              selectedCategory === cat.name
                ? "bg-orange-500 border-orange-500 text-white shadow-md shadow-orange-500/10"
                : "bg-white border-gray-150 text-gray-500 hover:text-gray-950 hover:bg-gray-50"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Core Catalog View Container */}
      {loading ? (
        // Loading Skeleton State
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-gray-50/50 rounded-2xl h-80 border border-gray-100 animate-pulse" />
          ))}
        </div>
      ) : sortedProducts.length === 0 ? (
        // Empty State
        <div className="text-center py-20 bg-gray-50/30 rounded-3xl border border-dashed border-gray-200 max-w-lg mx-auto">
          <div className="text-gray-300 flex justify-center mb-4">
            <MessageSquareCode className="w-12 h-12" />
          </div>
          <h3 className="text-lg font-bold text-gray-800">No Food Offerings Found</h3>
          <p className="text-gray-400 text-xs mt-1">
            We couldn't search any meal matching your filters. Try selecting another stall category.
          </p>
          <button
            onClick={() => {
              setSearchTerm("");
              setSelectedCategory("All");
              setSortBy("default");
            }}
            className="mt-6 px-5 py-2.5 bg-orange-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer hover:bg-orange-600 transition-all"
          >
            Reset Catalog Filters
          </button>
        </div>
      ) : (
        // Grid Container of Cards
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {sortedProducts.map((prod) => (
            <div
              key={prod.id}
              onClick={() => handleOpenDetails(prod)}
              className="group flex flex-col bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all overflow-hidden cursor-pointer"
            >
              <div className="relative h-48 overflow-hidden bg-gray-50">
                <img
                  src={prod.imageUrl}
                  alt={prod.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {!prod.isAvailable || prod.stockQty <= 0 ? (
                  <div className="absolute top-3 left-3 px-3 py-1 bg-red-650/90 text-white text-[10px] font-black rounded-full uppercase tracking-wider backdrop-blur-sm">
                    OUT OF STOCK
                  </div>
                ) : prod.stockQty <= 10 ? (
                  <div className="absolute top-3 left-3 px-3 py-1 bg-amber-500/95 text-white text-[10px] font-black rounded-full uppercase tracking-wider backdrop-blur-sm">
                    LOW STOCK
                  </div>
                ) : null}
                <div className="absolute bottom-3 right-3 px-3 py-1 bg-white/95 text-orange-600 text-sm font-black rounded-lg shadow-sm backdrop-blur-sm">
                  ₱{prod.price.toFixed(2)}
                </div>
              </div>

              <div className="flex-1 p-5 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-gray-950 group-hover:text-orange-600 transition-colors line-clamp-1">
                    {prod.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1 lines-clamp-2 leading-relaxed">
                    {prod.description || "Fresh local dish cooked hot."}
                  </p>
                </div>

                <div className="mt-5 pt-3 border-t border-gray-50 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-gray-400">
                    Stock: {prod.stockQty} portions left
                  </span>
                  <span className="text-xs text-orange-600 font-bold group-hover:translate-x-1.5 transition-transform">
                    View & Order &rarr;
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* --- SELECTED PRODUCT DETAIL DRAWER MODAL --- */}
      {activeItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Scrollable Area */}
            <div className="overflow-y-auto flex-1 pb-4">
              {/* Product Visual */}
              <div className="relative h-64 bg-gray-100">
                <img
                  src={activeItem.imageUrl}
                  alt={activeItem.name}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setActiveItem(null)}
                  className="absolute top-4 right-4 p-2 bg-black/40 hover:bg-black/65 text-white rounded-full transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Detailing Details */}
              <div className="p-6">
                <span className="text-xs uppercase font-extrabold text-orange-600 tracking-wider">
                  {categories.find((c) => c.id === activeItem.categoryId)?.name || "Stall Dish"}
                </span>
                <h2 className="text-2xl font-black text-gray-900 mt-1">{activeItem.name}</h2>
                <p className="text-sm text-gray-500 mt-3 leading-relaxed">
                  {activeItem.description || "Prepared with pure local ingredients, conforming strictly to premium hygienic standards and visual taste quality controls."}
                </p>

                {/* Counter and pricing tags list */}
                <div className="mt-6 flex justify-between items-center py-4 border-y border-gray-100">
                  <span className="text-sm font-semibold text-gray-700">Portions / Servings</span>
                  
                  <div className="flex items-center gap-4 bg-gray-100/80 px-4 py-2 rounded-2xl select-none">
                    <button
                      disabled={modalQty <= 1}
                      onClick={() => setModalQty(modalQty - 1)}
                      className="text-gray-500 hover:text-orange-600 disabled:text-gray-300 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="font-bold text-gray-900 text-sm min-w-5 text-center">{modalQty}</span>
                    <button
                      disabled={modalQty >= activeItem.stockQty}
                      onClick={() => setModalQty(modalQty + 1)}
                      className="text-gray-500 hover:text-orange-600 disabled:text-gray-300 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Notes Input */}
                <div className="mt-5">
                  <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                    Cooking instructions / Special Requests
                  </label>
                  <textarea
                    rows={3}
                    placeholder="E.g., No onions, extra chili oil on sisig, serve separate spoon, make it extra sweet..."
                    value={modalNotes}
                    onChange={(e) => setModalNotes(e.target.value)}
                    className="w-full bg-gray-50/50 border border-gray-200 focus:border-orange-500 focus:bg-white text-sm p-4 rounded-xl outline-none resize-none transition-all placeholder:text-gray-400"
                  />
                </div>
              </div>
            </div>

            {/* Sticky Actions bar inside modal */}
            <div className="bg-gray-50 border-t border-gray-100 p-4 flex gap-4 items-center justify-between">
              <div>
                <span className="text-xs text-gray-400 block font-semibold uppercase">Estimated Price</span>
                <span className="text-xl font-black text-orange-600">
                  ₱{(activeItem.price * modalQty).toFixed(2)}
                </span>
              </div>
              
              <button
                disabled={!activeItem.isAvailable || activeItem.stockQty <= 0}
                onClick={handleConfirmAdd}
                className={`py-3 px-8 font-bold text-sm rounded-xl shadow-md transition-all select-none cursor-pointer ${
                  activeItem.isAvailable && activeItem.stockQty > 0
                    ? "bg-orange-500 hover:bg-orange-600 text-white"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                }`}
              >
                Add {modalQty} servings to Tray
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
