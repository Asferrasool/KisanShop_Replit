import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { CartItem } from "@/lib/types";
import type { Customer } from "@shared/schema";

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCompleteSale: (customerId?: string, paymentMethod?: string) => void;
  total: number;
  tax: number;
  grandTotal: number;
}

export function Cart({ 
  items, 
  onUpdateQuantity, 
  onRemoveItem, 
  onCompleteSale,
  total,
  tax,
  grandTotal
}: CartProps) {
  const [selectedCustomer, setSelectedCustomer] = useState<string>("walk-in");
  const [paymentMethod, setPaymentMethod] = useState<string>("cash");

  const { data: customers = [] } = useQuery<Customer[]>({
    queryKey: ["/api/customers"],
  });

  const handleCompleteSale = () => {
    onCompleteSale(selectedCustomer === "walk-in" ? undefined : selectedCustomer, paymentMethod);
  };

  const paymentMethods = [
    { value: "cash", label: "Cash", icon: "💵" },
    { value: "credit", label: "Credit", icon: "💳" },
    { value: "jazzcash", label: "JazzCash", icon: "📱" },
    { value: "easypaisa", label: "Easypaisa", icon: "📱" },
  ];

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle data-testid="cart-title">Current Sale</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Cart Items */}
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {items.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8" data-testid="cart-empty">
              No items in cart
            </p>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-slate-800 text-sm" data-testid={`cart-item-name-${item.productId}`}>
                    {item.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    ₨ {item.price.toLocaleString()} × {item.quantity}
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                    data-testid={`cart-decrease-${item.productId}`}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="w-8 text-center text-sm" data-testid={`cart-quantity-${item.productId}`}>
                    {item.quantity}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    data-testid={`cart-increase-${item.productId}`}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemoveItem(item.productId)}
                    data-testid={`cart-remove-${item.productId}`}
                  >
                    <Trash2 className="h-3 w-3 text-red-500" />
                  </Button>
                </div>
                <p className="font-medium text-slate-800 ml-3" data-testid={`cart-item-total-${item.productId}`}>
                  ₨ {(item.price * item.quantity).toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>

        {/* Customer Selection */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Customer
          </label>
          <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
            <SelectTrigger data-testid="select-customer">
              <SelectValue placeholder="Walk-in Customer" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="walk-in">Walk-in Customer</SelectItem>
              {customers.map((customer) => (
                <SelectItem key={customer.id} value={customer.id}>
                  {customer.name} - {customer.village}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Totals */}
        <div className="border-t border-slate-200 pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Subtotal</span>
            <span className="font-medium" data-testid="cart-subtotal">
              ₨ {total.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-slate-600">Tax (17%)</span>
            <span className="font-medium" data-testid="cart-tax">
              ₨ {tax.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between text-lg font-bold border-t border-slate-200 pt-2">
            <span>Total</span>
            <span data-testid="cart-total">₨ {grandTotal.toLocaleString()}</span>
          </div>
        </div>

        {/* Payment Methods */}
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Payment Method
          </label>
          <div className="grid grid-cols-2 gap-2">
            {paymentMethods.map((method) => (
              <Button
                key={method.value}
                variant={paymentMethod === method.value ? "default" : "outline"}
                size="sm"
                onClick={() => setPaymentMethod(method.value)}
                className="justify-start"
                data-testid={`payment-${method.value}`}
              >
                <span className="mr-2">{method.icon}</span>
                {method.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          <Button 
            className="w-full" 
            onClick={handleCompleteSale}
            disabled={items.length === 0}
            data-testid="button-complete-sale"
          >
            Complete Sale
          </Button>
          <Button variant="outline" className="w-full" data-testid="button-hold-sale">
            Hold Sale
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
