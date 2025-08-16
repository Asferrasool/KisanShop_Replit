import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { ProductGrid } from "@/components/pos/product-grid";
import { Cart } from "@/components/pos/cart";
import { InvoiceModal } from "@/components/invoice/invoice-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useCart } from "@/hooks/use-cart";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Product, Sale, SaleItem, Customer } from "@shared/schema";

export default function POS() {
  const [searchTerm, setSearchTerm] = useState("");
  const [showInvoice, setShowInvoice] = useState(false);
  const [completedSale, setCompletedSale] = useState<Sale | null>(null);
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);
  const [saleCustomer, setSaleCustomer] = useState<Customer | null>(null);
  
  const { toast } = useToast();
  const {
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    getTotal,
    getTax,
    getGrandTotal
  } = useCart();

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const createSaleMutation = useMutation({
    mutationFn: async ({ sale, items }: { sale: any; items: any[] }) => {
      const response = await apiRequest("POST", "/api/sales", { sale, items });
      return response.json();
    },
    onSuccess: async (createdSale) => {
      // Fetch sale items
      const itemsResponse = await apiRequest("GET", `/api/sales/${createdSale.id}/items`);
      const items = await itemsResponse.json();
      
      setSaleItems(items);
      setCompletedSale(createdSale);
      setShowInvoice(true);
      clearCart();
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      
      toast({
        title: "Sale completed successfully",
        description: `Invoice ${createdSale.invoiceNo} generated`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to complete sale",
        variant: "destructive",
      });
    },
  });

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleProductSelect = (product: Product) => {
    addItem({
      productId: product.id,
      name: product.name,
      price: parseFloat(product.price),
      stock: product.stock,
    });
  };

  const handleCompleteSale = (customerId?: string, paymentMethod = "cash") => {
    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Cannot complete sale with empty cart",
        variant: "destructive",
      });
      return;
    }

    const customer = customerId ? customers.find(c => c.id === customerId) : null;
    setSaleCustomer(customer || null);

    const subtotal = getTotal();
    const tax = getTax();
    const total = getGrandTotal();

    const sale = {
      customerId: customerId || null,
      customerName: customer?.name || "Walk-in Customer",
      subtotal: subtotal.toString(),
      tax: tax.toString(),
      total: total.toString(),
      paymentMethod,
      paymentStatus: paymentMethod === "credit" ? "pending" : "paid",
    };

    const saleItemsData = items.map(item => ({
      productId: item.productId,
      productName: item.name,
      quantity: item.quantity,
      price: item.price.toString(),
      total: (item.price * item.quantity).toString(),
    }));

    createSaleMutation.mutate({ sale, items: saleItemsData });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Point of Sale" />
      
      <main className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
          {/* Product Selection */}
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Products</CardTitle>
                  <Input
                    type="search"
                    placeholder="Search products..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-64"
                    data-testid="product-search"
                  />
                </div>
              </CardHeader>
              <CardContent className="overflow-y-auto">
                <ProductGrid 
                  products={filteredProducts} 
                  onProductSelect={handleProductSelect}
                />
              </CardContent>
            </Card>
          </div>
          
          {/* Cart & Checkout */}
          <div>
            <Cart
              items={items}
              onUpdateQuantity={updateQuantity}
              onRemoveItem={removeItem}
              onCompleteSale={handleCompleteSale}
              total={getTotal()}
              tax={getTax()}
              grandTotal={getGrandTotal()}
            />
          </div>
        </div>
      </main>

      {/* Invoice Modal */}
      <InvoiceModal
        isOpen={showInvoice}
        onClose={() => setShowInvoice(false)}
        sale={completedSale}
        saleItems={saleItems}
        customer={saleCustomer}
      />
    </div>
  );
}
