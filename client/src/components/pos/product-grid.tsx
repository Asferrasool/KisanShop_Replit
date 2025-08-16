import { Card, CardContent } from "@/components/ui/card";
import { Package } from "lucide-react";
import type { Product } from "@shared/schema";

interface ProductGridProps {
  products: Product[];
  onProductSelect: (product: Product) => void;
}

export function ProductGrid({ products, onProductSelect }: ProductGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {products.map((product) => (
        <Card 
          key={product.id} 
          className="cursor-pointer hover:border-primary hover:shadow-md transition-all"
          onClick={() => onProductSelect(product)}
          data-testid={`product-card-${product.sku}`}
        >
          <CardContent className="p-4 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-lg mx-auto mb-3 flex items-center justify-center">
              <Package className="h-8 w-8 text-slate-600" />
            </div>
            <h3 className="font-medium text-slate-800 mb-1" data-testid={`product-name-${product.sku}`}>
              {product.name}
            </h3>
            <p className="text-sm text-slate-500 mb-2" data-testid={`product-pack-${product.sku}`}>
              {product.packSize}
            </p>
            <p className="text-lg font-bold text-primary" data-testid={`product-price-${product.sku}`}>
              ₨ {parseFloat(product.price).toLocaleString()}
            </p>
            <p className="text-xs text-slate-500" data-testid={`product-stock-${product.sku}`}>
              Stock: {product.stock}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
