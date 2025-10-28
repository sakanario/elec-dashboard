import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Package,
  AlertTriangle,
  TrendingUp,
  ArrowRight,
  Laptop,
  Smartphone,
  Tv,
  Tablet,
  Headphones,
  Camera,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import type { Product } from "@shared/schema";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const categoryIcons: Record<string, any> = {
  Laptop,
  Smartphone,
  TV: Tv,
  Tablet,
  Headphones,
  Camera,
  Smartwatch: Package,
  "Gaming Console": Package,
};

interface ProductsResponse {
  products: Product[];
  pagination: {
    page: number;
    limit: number;
    totalProducts: number;
    totalPages: number;
  };
}

export default function Dashboard() {
  const { data: productsData, isLoading } = useQuery<ProductsResponse>({
    queryKey: ["/api/products"],
  });

  const products = productsData?.products || [];

  const { data: stats } = useQuery<any>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const totalProducts = products.length;
  const lowStockProducts = products.filter((p) => p.stock < 10);
  const activeProducts = products.filter((p) => p.status === "active").length;

  const categoryCount = products.reduce((acc, product) => {
    acc[product.category] = (acc[product.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const categoryData = {
    labels: Object.keys(categoryCount),
    datasets: [
      {
        label: "Products by Category",
        data: Object.values(categoryCount),
        backgroundColor: [
          "hsl(var(--chart-1))",
          "hsl(var(--chart-2))",
          "hsl(var(--chart-3))",
          "hsl(var(--chart-4))",
          "hsl(var(--chart-5))",
        ],
        borderWidth: 0,
      },
    ],
  };

  const stockData = {
    labels: Object.keys(categoryCount),
    datasets: [
      {
        label: "Total Stock by Category",
        data: Object.keys(categoryCount).map((category) =>
          products
            .filter((p) => p.category === category)
            .reduce((sum, p) => sum + p.stock, 0)
        ),
        backgroundColor: "hsl(var(--primary))",
        borderRadius: 6,
      },
    ],
  };

  const recentlyAdded = products.slice(-3).reverse();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Welcome back! Here's what's happening with your store.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Products
            </CardTitle>
            <Package className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-total-products">
              {totalProducts}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {activeProducts} active
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Low Stock Alert
            </CardTitle>
            <AlertTriangle className="h-5 w-5 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-low-stock">
              {lowStockProducts.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Products below 10 units
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Categories
            </CardTitle>
            <TrendingUp className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="text-categories">
              {Object.keys(categoryCount).length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Product categories
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Products by Category</CardTitle>
          </CardHeader>
          <CardContent className="h-80 flex items-center justify-center">
            {Object.keys(categoryCount).length > 0 ? (
              <Doughnut
                data={categoryData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "bottom",
                    },
                  },
                }}
              />
            ) : (
              <p className="text-muted-foreground text-sm">No data available</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Stock by Category</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {Object.keys(categoryCount).length > 0 ? (
              <Bar
                data={stockData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: false,
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                    },
                  },
                }}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <p className="text-muted-foreground text-sm">No data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2">
            <CardTitle>Category Breakdown</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/products">
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.keys(categoryCount).length > 0 ? (
                Object.entries(categoryCount).map(([category, count]) => {
                  const Icon = categoryIcons[category] || Package;
                  const percentage = ((count / totalProducts) * 100).toFixed(1);
                  return (
                    <div
                      key={category}
                      className="flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                          <Icon className="h-5 w-5 text-muted-foreground" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{category}</p>
                          <p className="text-xs text-muted-foreground">
                            {count} products
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary">{percentage}%</Badge>
                    </div>
                  );
                })
              ) : (
                <p className="text-muted-foreground text-sm text-center py-8">
                  No products yet
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {lowStockProducts.length > 0 && (
                <div className="flex gap-3 p-4 rounded-lg border border-destructive/20 bg-destructive/5">
                  <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">Low Stock Alert</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {lowStockProducts.length} products are running low on stock
                    </p>
                  </div>
                </div>
              )}

              {recentlyAdded.length > 0 && (
                <div className="flex gap-3 p-4 rounded-lg border bg-card">
                  <TrendingUp className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-sm">Recently Added</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {recentlyAdded.length} new products added
                    </p>
                  </div>
                </div>
              )}

              {products.length === 0 && (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">
                    No notifications yet
                  </p>
                  <Button variant="outline" size="sm" className="mt-4" asChild>
                    <Link href="/products">Add Your First Product</Link>
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
