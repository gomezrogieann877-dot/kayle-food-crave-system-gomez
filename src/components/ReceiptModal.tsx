import { useRef } from "react";
import { Printer, X, Check, Clock, AlertCircle } from "lucide-react";
import { Order, StoreSettings } from "../types";

interface ReceiptModalProps {
  order: Order;
  settings: StoreSettings | null;
  onClose: () => void;
}

export function ReceiptModal({ order, settings, onClose }: ReceiptModalProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printContent = printAreaRef.current?.innerHTML;
    const originalContent = document.body.innerHTML;

    if (printContent) {
      const printWindow = window.open("", "_blank");
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Receipt - ${order.orderCode}</title>
              <style>
                body {
                  font-family: 'Courier New', Courier, monospace;
                  padding: 20px;
                  color: #000;
                  max-width: 320px;
                  margin: 0 auto;
                }
                .text-center { text-align: center; }
                .text-right { text-align: right; }
                .border-dashed { border-top: 1px dashed #000; margin: 10px 0; }
                .item-row { display: flex; justify-content: space-between; margin-bottom: 5px; }
                .small { font-size: 11px; }
                .bold { font-weight: bold; }
                .header-title { font-size: 18px; margin-bottom: 2px; text-transform: uppercase; }
              </style>
            </head>
            <body>
              ${printContent}
              <script>
                window.onload = function() {
                  window.print();
                  setTimeout(function() { window.close(); }, 500);
                }
              </script>
            </body>
          </html>
        `);
        printWindow.document.close();
      }
    }
  };

  const statusIcons = {
    Pending: { label: "Pending Verification", color: "bg-amber-100 text-amber-800 border-amber-200", icon: Clock },
    Confirmed: { label: "Order Confirmed", color: "bg-blue-100 text-blue-800 border-blue-200", icon: Check },
    Preparing: { label: "Kitchen Preparing", color: "bg-orange-100 text-orange-800 border-orange-200", icon: Clock },
    "Ready for Pickup": { label: "Ready for Pickup", color: "bg-indigo-100 text-indigo-800 border-indigo-200", icon: Check },
    Completed: { label: "Order Completed", color: "bg-emerald-100 text-emerald-800 border-emerald-200", icon: Check },
    Cancelled: { label: "Cancelled", color: "bg-rose-100 text-rose-800 border-rose-200", icon: AlertCircle },
  }[order.status];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-900">Official Order Receipt</h3>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content / Printable Thermal Template */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
          <div
            ref={printAreaRef}
            className="mx-auto w-full max-w-sm p-6 bg-white border border-gray-200 shadow-sm rounded-xl font-mono text-sm text-gray-800"
            style={{ fontFamily: "'Courier New', Courier, monospace" }}
          >
            {/* Header */}
            <div className="text-center mb-4">
              <h2 className="text-xl font-black text-gray-900 uppercase">
                {settings?.businessName || "KAYLE FOOD CRAVE"}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {settings?.address || "Terminal Ave, Manila"}
              </p>
              <p className="text-xs text-gray-500">{settings?.phone || "0917-000-0000"}</p>
            </div>

            <div className="border-t border-dashed border-gray-300 my-3"></div>

            {/* Meta */}
            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span>ORDER ID:</span>
                <span className="font-bold">{order.orderCode}</span>
              </div>
              <div className="flex justify-between">
                <span>DATE:</span>
                <span>{new Date(order.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>CONTACT:</span>
                <span>{order.phone}</span>
              </div>
              <div className="flex justify-between">
                <span>PAYMENT METD:</span>
                <span className="font-bold">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span>STATUS:</span>
                <span className="font-bold uppercase">{order.status}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-gray-300 my-3"></div>

            {/* Items */}
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-bold text-gray-500">
                <span>QTY/ITEM</span>
                <span>TOTAL</span>
              </div>
              
              {order.items.map((item) => (
                <div key={item.id} className="text-xs">
                  <div className="flex items-start gap-2.5 my-1.5">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-10 h-10 object-cover rounded-lg border border-gray-150 shrink-0"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <span className="font-bold text-gray-905">
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-semibold text-gray-900 font-mono">
                          ₱{(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                      <div className="text-[10px] text-gray-400">
                        @ ₱{item.price.toFixed(2)} each
                      </div>
                      {item.notes && (
                        <div className="text-[10px] text-orange-600 italic mt-0.5">
                          * Note: {item.notes}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-dashed border-gray-300 my-3"></div>

            {/* Calculations */}
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>SUBTOTAL:</span>
                <span>₱{order.subtotalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>DELIVERY FEE:</span>
                <span>₱{order.deliveryFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-950 text-base pt-1">
                <span>TOTAL PHP:</span>
                <span>₱{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="border-t border-dashed border-gray-300 my-3"></div>

            {/* Address */}
            <div className="text-xs">
              <span className="font-bold block mb-1">DELIVER TO:</span>
              <p className="text-gray-600 leading-tight leading-relaxed">
                {order.deliveryAddress}
              </p>
              {order.notes && (
                <p className="text-[11px] text-gray-500 italic mt-1 pl-1">
                  Remark: "{order.notes}"
                </p>
              )}
            </div>

            <div className="border-t border-dashed border-gray-300 my-4"></div>

            {/* Footer barcode/thank note */}
            <div className="text-center text-xs space-y-2">
              <p className="font-black italic text-gray-900">THANK YOU FOR ORDERING!</p>
              <div className="inline-block px-4 py-1.5 bg-gray-100 font-mono tracking-widest text-center text-[10px] text-gray-700 select-none">
                ||| | ||| || ||| ||| |
                <br />
                {order.orderCode}
              </div>
              <p className="text-[10px] text-gray-400">Powered by Kayle Systems</p>
            </div>

          </div>
        </div>

        {/* Modal Controls */}
        <div className="flex gap-3 p-4 bg-gray-50 border-t border-gray-100 rounded-b-2xl">
          <button
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl shadow-sm transition-all text-sm cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Thermal Receipt
          </button>
          <button
            onClick={onClose}
            className="py-2.5 px-4 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl text-sm transition-all cursor-pointer"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
