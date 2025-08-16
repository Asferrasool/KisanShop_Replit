import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { MetricCard } from "@/components/ui/metric-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  DollarSign, 
  CreditCard, 
  AlertTriangle, 
  Users,
  ShoppingCart,
  TrendingUp,
  Package,
  FileText,
  UserPlus,
  Plus
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import type { DashboardMetrics, SalesTrend, TopProduct } from "@/lib/types";

export default function Dashboard() {
  const { data: metrics } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: salesTrends = [] } = useQuery<SalesTrend[]>({
    queryKey: ["/api/dashboard/sales-trends"],
  });

  const { data: topProducts = [] } = useQuery<TopProduct[]>({
    queryKey: ["/api/dashboard/top-products"],
  });

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Dashboard" />
      
      <main className="flex-1 overflow-auto p-6">
        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Today's Sales"
            value={`₨ ${metrics?.todaySales?.toLocaleString() || '0'}`}
            change={{
              value: "+12.5%",
              trend: "up",
              label: "from yesterday"
            }}
            icon={DollarSign}
            iconColor="bg-emerald-100 text-emerald-600"
          />
          
          <MetricCard
            title="Pending Credit"
            value={`₨ ${metrics?.pendingCredit?.toLocaleString() || '0'}`}
            change={{
              value: "15 customers",
              trend: "down",
              label: "overdue"
            }}
            icon={CreditCard}
            iconColor="bg-amber-100 text-amber-600"
          />
          
          <MetricCard
            title="Low Stock Items"
            value={metrics?.lowStockItems?.toString() || '0'}
            change={{
              value: "Needs",
              trend: "down",
              label: "restocking"
            }}
            icon={AlertTriangle}
            iconColor="bg-red-100 text-red-600"
          />
          
          <MetricCard
            title="Total Customers"
            value={metrics?.totalCustomers?.toString() || '0'}
            change={{
              value: "+5",
              trend: "up",
              label: "new this week"
            }}
            icon={Users}
            iconColor="bg-blue-100 text-blue-600"
          />
        </div>

        {/* Charts and Activity Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Sales Chart */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Sales Trends</CardTitle>
                  <select className="px-3 py-1 border border-slate-300 rounded-lg text-sm">
                    <option>Last 7 days</option>
                    <option>Last 30 days</option>
                    <option>Last 3 months</option>
                  </select>
                </div>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={salesTrends}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis 
                        dataKey="date" 
                        stroke="#64748b"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="#64748b"
                        fontSize={12}
                        tickFormatter={(value) => `₨${value.toLocaleString()}`}
                      />
                      <Tooltip 
                        formatter={(value: number) => [`₨${value.toLocaleString()}`, 'Sales']}
                        labelStyle={{ color: '#475569' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="sales" 
                        stroke="#3b82f6" 
                        strokeWidth={3}
                        dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, stroke: '#3b82f6', strokeWidth: 2 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
          
          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <ShoppingCart className="h-4 w-4 text-emerald-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">Sale completed</p>
                    <p className="text-xs text-slate-500">₨ 2,450 • Fertilizer Pack</p>
                    <p className="text-xs text-slate-400">2 minutes ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Package className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">Stock received</p>
                    <p className="text-xs text-slate-500">50 bags Urea from Punjab Fertilizer</p>
                    <p className="text-xs text-slate-400">1 hour ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <AlertTriangle className="h-4 w-4 text-amber-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">Low stock alert</p>
                    <p className="text-xs text-slate-500">Pesticide XYZ running low</p>
                    <p className="text-xs text-slate-400">3 hours ago</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">Payment received</p>
                    <p className="text-xs text-slate-500">₨ 15,000 from Malik Farms</p>
                    <p className="text-xs text-slate-400">5 hours ago</p>
                  </div>
                </div>
              </div>
              <Button variant="ghost" className="w-full mt-4 text-primary" data-testid="button-view-activity">
                View all activity
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions and Top Products */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <Button 
                  variant="outline" 
                  className="h-20 flex-col space-y-2 border-dashed hover:border-primary hover:bg-primary/5"
                  data-testid="quick-action-new-sale"
                >
                  <Plus className="h-6 w-6" />
                  <span className="text-sm">New Sale</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-20 flex-col space-y-2 border-dashed hover:border-primary hover:bg-primary/5"
                  data-testid="quick-action-add-customer"
                >
                  <UserPlus className="h-6 w-6" />
                  <span className="text-sm">Add Customer</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-20 flex-col space-y-2 border-dashed hover:border-primary hover:bg-primary/5"
                  data-testid="quick-action-add-product"
                >
                  <Package className="h-6 w-6" />
                  <span className="text-sm">Add Product</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-20 flex-col space-y-2 border-dashed hover:border-primary hover:bg-primary/5"
                  data-testid="quick-action-generate-report"
                >
                  <FileText className="h-6 w-6" />
                  <span className="text-sm">Generate Report</span>
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Top Products */}
          <Card>
            <CardHeader>
              <CardTitle>Top Selling Products</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topProducts.map((product) => (
                  <div key={product.productId} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                        <Package className="h-5 w-5 text-slate-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-800">{product.productName}</p>
                        <p className="text-xs text-slate-500">{product.quantity} sold</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-slate-800">
                        ₨ {product.revenue.toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
                {topProducts.length === 0 && (
                  <p className="text-sm text-slate-500 text-center py-4">No sales data available</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
