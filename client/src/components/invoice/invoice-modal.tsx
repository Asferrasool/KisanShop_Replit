import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Printer, MessageSquare, X } from "lucide-react";
import type { Sale, SaleItem, Customer } from "@shared/schema";

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  sale: Sale | null;
  saleItems: SaleItem[];
  customer: Customer | null;
}

export function InvoiceModal({ isOpen, onClose, sale, saleItems, customer }: InvoiceModalProps) {
  if (!sale) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleWhatsApp = () => {
    const message = `Invoice ${sale.invoiceNo}\nTotal: ₨ ${parseFloat(sale.total).toLocaleString()}\nThank you for your business!`;
    const phone = customer?.phone?.replace(/[^\d]/g, '') || '';
    if (phone) {
      window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-screen overflow-y-auto" data-testid="invoice-modal">
        <DialogHeader>
          <DialogTitle>Invoice</DialogTitle>
        </DialogHeader>
        
        <div className="p-6 bg-white">
          {/* Invoice Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h1 className="text-3xl font-bold text-slate-800">KisanShop</h1>
              <p className="text-slate-600">Agricultural Input Store</p>
              <p className="text-sm text-slate-500 mt-2">Chichawatni, Punjab, Pakistan</p>
              <p className="text-sm text-slate-500">Phone: +92 300 123 4567</p>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold text-slate-800">INVOICE</h2>
              <p className="text-slate-600" data-testid="invoice-number">{sale.invoiceNo}</p>
              <p className="text-sm text-slate-500 mt-2" data-testid="invoice-date">
                Date: {new Date(sale.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
          
          {/* Customer Info */}
          <div className="bg-slate-50 rounded-lg p-4 mb-6">
            <h3 className="font-semibold text-slate-800 mb-2">Bill To:</h3>
            <p className="font-medium text-slate-800" data-testid="invoice-customer-name">
              {customer?.name || sale.customerName || "Walk-in Customer"}
            </p>
            {customer?.village && (
              <p className="text-slate-600">{customer.village}</p>
            )}
            {customer?.phone && (
              <p className="text-slate-600">Phone: {customer.phone}</p>
            )}
          </div>
          
          {/* Invoice Items */}
          <div className="mb-6">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-slate-200">
                  <th className="text-left py-3 font-semibold text-slate-700">Item</th>
                  <th className="text-center py-3 font-semibold text-slate-700">Qty</th>
                  <th className="text-right py-3 font-semibold text-slate-700">Rate</th>
                  <th className="text-right py-3 font-semibold text-slate-700">Amount</th>
                </tr>
              </thead>
              <tbody>
                {saleItems.map((item) => (
                  <tr key={item.id} className="border-b border-slate-100">
                    <td className="py-3">
                      <p className="font-medium text-slate-800">{item.productName}</p>
                    </td>
                    <td className="py-3 text-center">{item.quantity}</td>
                    <td className="py-3 text-right">₨ {parseFloat(item.price).toLocaleString()}</td>
                    <td className="py-3 text-right">₨ {parseFloat(item.total).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Invoice Totals */}
          <div className="flex justify-end">
            <div className="w-64">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-600">Subtotal:</span>
                  <span className="font-medium" data-testid="invoice-subtotal">
                    ₨ {parseFloat(sale.subtotal).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Tax (17%):</span>
                  <span className="font-medium" data-testid="invoice-tax">
                    ₨ {parseFloat(sale.tax).toLocaleString()}
                  </span>
                </div>
                <div className="border-t border-slate-200 pt-2">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span data-testid="invoice-total">
                      ₨ {parseFloat(sale.total).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Payment Info */}
          <div className="mt-6 p-4 bg-emerald-50 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-medium text-emerald-800">Payment Method:</span>
              <span className="text-emerald-700 capitalize">{sale.paymentMethod}</span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span className="font-medium text-emerald-800">Payment Status:</span>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 capitalize">
                {sale.paymentStatus}
              </span>
            </div>
          </div>
          
          {/* Footer */}
          <div className="mt-8 pt-4 border-t border-slate-200 text-center text-sm text-slate-500">
            <p>Thank you for your business!</p>
            <p className="mt-1">For queries, contact us at +92 300 123 4567</p>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex space-x-3 p-6 border-t">
          <Button onClick={handlePrint} className="flex-1" data-testid="button-print">
            <Printer className="h-4 w-4 mr-2" />
            Print Invoice
          </Button>
          <Button onClick={handleWhatsApp} variant="outline" className="flex-1" data-testid="button-whatsapp">
            <MessageSquare className="h-4 w-4 mr-2" />
            Send WhatsApp
          </Button>
          <Button onClick={onClose} variant="ghost" data-testid="button-close-invoice">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
