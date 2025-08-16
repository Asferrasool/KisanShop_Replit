export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  stock: number;
}

export interface DashboardMetrics {
  todaySales: number;
  pendingCredit: number;
  lowStockItems: number;
  totalCustomers: number;
}

export interface SalesTrend {
  date: string;
  sales: number;
}

export interface TopProduct {
  productId: string;
  productName: string;
  quantity: number;
  revenue: number;
}
