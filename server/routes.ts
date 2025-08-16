import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertProductSchema, 
  insertCustomerSchema, 
  insertSupplierSchema,
  insertSaleSchema,
  insertSaleItemSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Products
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      res.status(400).json({ error: "Invalid product data" });
    }
  });

  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  app.put("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.updateProduct(req.params.id, req.body);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      const success = await storage.deleteProduct(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // Customers
  app.get("/api/customers", async (req, res) => {
    try {
      const customers = await storage.getCustomers();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customers" });
    }
  });

  app.post("/api/customers", async (req, res) => {
    try {
      const customerData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(customerData);
      res.status(201).json(customer);
    } catch (error) {
      res.status(400).json({ error: "Invalid customer data" });
    }
  });

  app.get("/api/customers/:id", async (req, res) => {
    try {
      const customer = await storage.getCustomer(req.params.id);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customer" });
    }
  });

  app.put("/api/customers/:id", async (req, res) => {
    try {
      const customer = await storage.updateCustomer(req.params.id, req.body);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      res.status(500).json({ error: "Failed to update customer" });
    }
  });

  // Suppliers
  app.get("/api/suppliers", async (req, res) => {
    try {
      const suppliers = await storage.getSuppliers();
      res.json(suppliers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch suppliers" });
    }
  });

  app.post("/api/suppliers", async (req, res) => {
    try {
      const supplierData = insertSupplierSchema.parse(req.body);
      const supplier = await storage.createSupplier(supplierData);
      res.status(201).json(supplier);
    } catch (error) {
      res.status(400).json({ error: "Invalid supplier data" });
    }
  });

  // Sales
  app.get("/api/sales", async (req, res) => {
    try {
      const sales = await storage.getSales();
      res.json(sales);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sales" });
    }
  });

  app.post("/api/sales", async (req, res) => {
    try {
      const { sale, items } = req.body;
      
      // Generate invoice number
      const invoiceNo = `INV-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      
      const saleData = insertSaleSchema.parse({ ...sale, invoiceNo });
      const createdSale = await storage.createSale(saleData);

      // Create sale items
      for (const item of items) {
        const saleItemData = insertSaleItemSchema.parse({
          ...item,
          saleId: createdSale.id
        });
        await storage.createSaleItem(saleItemData);
      }

      // Update customer credit balance if credit sale
      if (sale.customerId && sale.paymentMethod === "credit") {
        const customer = await storage.getCustomer(sale.customerId);
        if (customer) {
          const newBalance = parseFloat(customer.creditBalance) + parseFloat(sale.total);
          await storage.updateCustomer(sale.customerId, {
            creditBalance: newBalance.toString()
          });
        }
      }

      res.status(201).json(createdSale);
    } catch (error) {
      console.error("Sale creation error:", error);
      res.status(400).json({ error: "Invalid sale data" });
    }
  });

  app.get("/api/sales/:id/items", async (req, res) => {
    try {
      const items = await storage.getSaleItems(req.params.id);
      res.json(items);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sale items" });
    }
  });

  // Dashboard metrics
  app.get("/api/dashboard/metrics", async (req, res) => {
    try {
      const metrics = await storage.getDashboardMetrics();
      res.json(metrics);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard metrics" });
    }
  });

  // Sales trends for chart
  app.get("/api/dashboard/sales-trends", async (req, res) => {
    try {
      const sales = await storage.getSales();
      const last7Days = [];
      
      for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);
        
        const nextDay = new Date(date);
        nextDay.setDate(date.getDate() + 1);
        
        const dayTotal = sales
          .filter(sale => {
            const saleDate = new Date(sale.createdAt);
            return saleDate >= date && saleDate < nextDay;
          })
          .reduce((sum, sale) => sum + parseFloat(sale.total), 0);
        
        last7Days.push({
          date: date.toLocaleDateString('en-US', { weekday: 'short' }),
          sales: Math.round(dayTotal)
        });
      }
      
      res.json(last7Days);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch sales trends" });
    }
  });

  // Top products
  app.get("/api/dashboard/top-products", async (req, res) => {
    try {
      const sales = await storage.getSales();
      const saleItems = [];
      
      for (const sale of sales) {
        const items = await storage.getSaleItems(sale.id);
        saleItems.push(...items);
      }

      const productSales = new Map();
      
      for (const item of saleItems) {
        const key = item.productId;
        if (productSales.has(key)) {
          const existing = productSales.get(key);
          productSales.set(key, {
            ...existing,
            quantity: existing.quantity + item.quantity,
            revenue: existing.revenue + parseFloat(item.total)
          });
        } else {
          productSales.set(key, {
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            revenue: parseFloat(item.total)
          });
        }
      }

      const topProducts = Array.from(productSales.values())
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 5);

      res.json(topProducts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch top products" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
