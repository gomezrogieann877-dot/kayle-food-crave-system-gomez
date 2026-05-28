import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { QrCode, ClipboardCheck, Phone, MapPin, UploadCloud, ChevronLeft, CreditCard, ShoppingBag, Landmark } from "lucide-react";

export function CheckoutPage() {
  const { cart, settings, getCartTotal, placeOrder, showToast } = useApp();
  const navigate = useNavigate();

  // Core checkout forms
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "GCash" | "Maya">("Cash");

  // QR upload specific states
  const [copied, setCopied] = useState(false);
  const [reference, setReference] = useState("");
  const [proofBase64, setProofBase64] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { subtotal, delivery, total } = getCartTotal();

  // Copy helper for GCash / Maya mock numbers
  const handleCopy = (num: string) => {
    navigator.clipboard.writeText(num);
    setCopied(true);
    showToast("Merchant phone copied to clipboard", "info");
    setTimeout(() => setCopied(false), 2000);
  };

  // Convert uploaded physical screenshots into base64 images safely
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        showToast("Maximum screen size is 10MB", "error");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofBase64(String(reader.result));
        showToast("Payment receipt screenshot loaded!", "success");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofBase64(String(reader.result));
        showToast("Receipt screenshot dropped successfully!", "success");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cart.length === 0) {
      showToast("Shopping tray is empty!", "error");
      return;
    }
    if (!phone) {
      showToast("Phone contact number is required for notification SMS", "error");
      return;
    }
    if (paymentMethod !== "Cash" && !address) {
      showToast("Delivery address is required for GCash/Maya online delivery bookings", "error");
      return;
    }
    if (paymentMethod !== "Cash" && !proofBase64) {
      showToast("Please upload an e-wallet transfer slip or transaction screenshot", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const placed = await placeOrder(address, phone, notes, paymentMethod, proofBase64);
      navigate("/dashboard?tab=orders");
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="max-w-md mx-auto py-20 px-6 text-center">
        <div className="w-16 h-16 bg-orange-50 text-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-black text-gray-900">Your Tray is Empty</h2>
        <p className="text-sm text-gray-500 mt-2">
          Add some sizzling meals or traditional coolers first before checking out.
        </p>
        <Link
          to="/menu"
          className="mt-6 inline-block px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm rounded-xl shadow-md transition-all cursor-pointer"
        >
          Explore Menu Stalls
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      
      <div className="mb-8 flex items-center gap-2">
        <Link to="/menu" className="p-2 bg-gray-50 hover:bg-gray-100 text-gray-500 rounded-xl transition-all cursor-pointer">
          <ChevronLeft className="w-4 h-4" />
        </Link>
        <div>
          <span className="text-[10px] text-orange-600 uppercase font-extrabold tracking-widest">Secure Gateway</span>
          <h1 className="text-2xl font-black text-gray-950 mt-0.5">Finalize Food Court Order</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        
        {/* Left Module: Checkout Form details */}
        <form onSubmit={handleSubmitOrder} className="lg:col-span-7 space-y-6">
          
          {/* Customer info */}
          <div className="bg-white p-6 border border-gray-100 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-base text-gray-950 border-b border-gray-50 pb-3">
              1. Customer Contact & Location
            </h3>
            
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 tracking-wider mb-2 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-orange-500" />
                  Active Contact Mobile (Format: 0917-xxxx-xxx)
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g., 09171234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-gray-55/40 border border-gray-200 focus:border-orange-500 py-3 px-4 text-sm rounded-xl outline-none transition-all font-mono"
                />
              </div>

              {paymentMethod !== "Cash" && (
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-600 tracking-wider mb-2 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-orange-500" />
                    Delivery Residential Address
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Provide street block, room unit, landmark details in Quezon City or Manila..."
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-gray-55/40 border border-gray-200 focus:border-orange-500 py-3 px-4 text-sm rounded-xl outline-none resize-none transition-all placeholder:text-gray-400"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase text-gray-600 tracking-wider mb-2">
                  Special Delivery Requests / Dietary Notes
                </label>
                <input
                  type="text"
                  placeholder="e.g., Deliver items cold, ring doorbell, call upon arrival..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-gray-55/40 border border-gray-200 focus:border-orange-500 py-3 px-4 text-sm rounded-xl outline-none transition-all"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white p-6 border border-gray-100 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-base text-gray-950 border-b border-gray-50 pb-3">
              2. Settle Bill & Payment Option
            </h3>

            <div className="grid grid-cols-3 gap-4">
              {/* Cash option works as Dine in store pickup */}
              <label className={`border p-4 rounded-xl flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-all ${
                paymentMethod === "Cash"
                  ? "border-orange-500 bg-orange-50/20 text-orange-700 font-extrabold"
                  : "border-gray-200 hover:border-gray-300 text-gray-500"
              }`}>
                <input
                  type="radio"
                  name="pmethod"
                  checked={paymentMethod === "Cash"}
                  onChange={() => setPaymentMethod("Cash")}
                  className="sr-only"
                />
                <Landmark className="w-5 h-5 text-amber-600" />
                <span className="text-xs">Cash on Pickup</span>
              </label>

              {/* GCash online */}
              <label className={`border p-4 rounded-xl flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-all ${
                paymentMethod === "GCash"
                  ? "border-blue-500 bg-blue-50/20 text-blue-800 font-extrabold"
                  : "border-gray-200 hover:border-gray-300 text-gray-500"
              }`}>
                <input
                  type="radio"
                  name="pmethod"
                  checked={paymentMethod === "GCash"}
                  onChange={() => setPaymentMethod("GCash")}
                  className="sr-only"
                />
                <QrCode className="w-5 h-5 text-blue-600" />
                <span className="text-xs">GCash Transfer</span>
              </label>

              {/* PayMaya online */}
              <label className={`border p-4 rounded-xl flex flex-col items-center justify-center text-center gap-2 cursor-pointer transition-all ${
                paymentMethod === "Maya"
                  ? "border-emerald-500 bg-emerald-50/20 text-emerald-800 font-extrabold"
                  : "border-gray-200 hover:border-gray-300 text-gray-500"
              }`}>
                <input
                  type="radio"
                  name="pmethod"
                  checked={paymentMethod === "Maya"}
                  onChange={() => setPaymentMethod("Maya")}
                  className="sr-only"
                />
                <CreditCard className="w-5 h-5 text-emerald-600" />
                <span className="text-xs">Maya Pay</span>
              </label>
            </div>

            {/* Render E-Wallet merchant instructions & QR scanner if GCash/Maya active */}
            {paymentMethod !== "Cash" && (
              <div className="bg-gray-50/80 p-5 rounded-xl border border-gray-100 mt-4 space-y-4">
                <div className="flex flex-col md:flex-row gap-5 items-center">
                  {/* Mock QR image */}
                  <div className="w-32 h-32 bg-white p-2 border border-gray-200 rounded-lg shrink-0 overflow-hidden shadow-sm">
                    <img
                      src={paymentMethod === "GCash" ? settings?.gcashQr : settings?.mayaQr}
                      alt="Merchant QR"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Text directives */}
                  <div className="flex-1 text-xs space-y-2">
                    <h4 className="font-bold text-gray-900 border-b border-gray-100 pb-1.5 uppercase tracking-wide flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-orange-500" />
                      Scan QR code or Transfer Manually
                    </h4>
                    <p className="text-gray-500 leading-relaxed">
                      Please transfer the exact total amount of <strong className="text-gray-900">₱{total.toFixed(2)}</strong> to our authorized food stall merchant account.
                    </p>
                    <div className="flex gap-2 items-center text-xs bg-white p-2.5 rounded-lg border border-gray-150 inline-block font-mono max-w-fit">
                      <span className="text-gray-400">Merchant No:</span>
                      <strong className="text-gray-900 select-all">0917-123-4567</strong>
                      <button
                        type="button"
                        onClick={() => handleCopy("09171234567")}
                        className="text-orange-500 hover:text-orange-600 hover:underline cursor-pointer pl-2 flex items-center gap-1"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" />
                        {copied ? "Copied" : "Copy"}
                      </button>
                    </div>
                  </div>
                </div>

                {/* File screen details uploader */}
                <div className="border bg-white rounded-xl p-4 flex flex-col items-center justify-center text-center">
                  <span className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                    Upload Payment Slip screenshot
                  </span>

                  <div
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                    className="w-full border-2 border-dashed border-gray-200 rounded-lg p-6 hover:bg-gray-50/40 hover:border-orange-300 transition-all flex flex-col items-center justify-center cursor-pointer"
                  >
                    {proofBase64 ? (
                      <div className="space-y-3">
                        <img
                          src={proofBase64}
                          alt="Uploaded receipt"
                          className="w-24 h-24 object-cover mx-auto rounded-lg shadow-md border border-gray-300"
                        />
                        <button
                          type="button"
                          onClick={() => setProofBase64("")}
                          className="text-xs text-rose-500 hover:underline cursor-pointer"
                        >
                          Change slip screenshot
                        </button>
                      </div>
                    ) : (
                      <label className="cursor-pointer space-y-1 block">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                        <UploadCloud className="w-8 h-8 text-gray-400 mx-auto" />
                        <span className="text-xs text-orange-500 font-bold hover:underline block">
                          Browse physical image
                        </span>
                        <span className="text-[10px] text-gray-400 block mt-1">
                          Accepts GCash or Maya references (Max 10MB)
                        </span>
                      </label>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-4 bg-orange-500 hover:bg-orange-600 text-white font-black text-sm rounded-xl transition-all shadow-lg hover:shadow-orange-500/10 cursor-pointer flex items-center justify-center gap-2 select-none"
          >
            {isSubmitting ? (
              <span>Processing order & validations...</span>
            ) : (
              <span>Submit KFC Food Court Order (₱{total.toFixed(2)})</span>
            )}
          </button>

        </form>

        {/* Right Module: Cart Items breakdown */}
        <div className="lg:col-span-5 bg-white p-6 border border-gray-100 rounded-2xl shadow-sm space-y-6">
          <h3 className="font-bold text-base text-gray-950 border-b border-gray-50 pb-3">
            Tray Food Summary
          </h3>

          <div className="divide-y divide-gray-50 max-h-[40vh] overflow-y-auto pr-2">
            {cart.map((item) => (
              <div key={item.productId} className="py-3 flex items-start gap-3">
                <img
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  className="w-12 h-12 object-cover rounded-lg border border-gray-100"
                />
                <div className="flex-1 text-xs">
                  <h4 className="font-bold text-gray-900">{item.product.name}</h4>
                  <p className="text-gray-400 mt-0.5">Qty: {item.quantity} portions</p>
                  {item.notes && (
                    <p className="text-[10px] text-gray-400 italic mt-1 pl-1 border-l-2 border-orange-500/50">
                      * "{item.notes}"
                    </p>
                  )}
                </div>
                <span className="text-xs font-bold text-gray-900">
                  ₱{(item.product.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-dashed border-gray-200 pt-4 space-y-2 text-xs">
            <div className="flex justify-between text-gray-500">
              <span>Items Subtotal</span>
              <span>₱{subtotal.toFixed(2)}</span>
            </div>
            
            {/* Show dynamic delivery charge context based on Cash (Pickup/Dine-In) vs QR Code options */}
            <div className="flex justify-between text-gray-500">
              <span>Delivery Book Fee</span>
              {paymentMethod === "Cash" ? (
                <span className="text-emerald-600 font-bold uppercase text-[10px]">Free Dine-in / Pickup</span>
              ) : (
                <span>₱{delivery.toFixed(2)}</span>
              )}
            </div>

            <div className="flex justify-between text-base font-black text-gray-955 pt-2 border-t border-gray-100">
              <span>Total Amount (PHP)</span>
              <span className="text-orange-600">₱{total.toFixed(2)}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
