import { 
  type User, type InsertUser,
  type Product, type InsertProduct,
  type Customer, type InsertCustomer,
  type Supplier, type InsertSupplier,
  type Sale, type InsertSale,
  type SaleItem, type InsertSaleItem,
  type Purchase, type InsertPurchase,
  type PurchaseItem, type InsertPurchaseItem
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Products
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, product: Partial<Product>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;

  // Customers
  getCustomers(): Promise<Customer[]>;
  getCustomer(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, customer: Partial<Customer>): Promise<Customer | undefined>;
  deleteCustomer(id: string): Promise<boolean>;

  // Suppliers
  getSuppliers(): Promise<Supplier[]>;
  getSupplier(id: string): Promise<Supplier | undefined>;
  createSupplier(supplier: InsertSupplier): Promise<Supplier>;
  updateSupplier(id: string, supplier: Partial<Supplier>): Promise<Supplier | undefined>;
  deleteSupplier(id: string): Promise<boolean>;

  // Sales
  getSales(): Promise<Sale[]>;
  getSale(id: string): Promise<Sale | undefined>;
  createSale(sale: InsertSale): Promise<Sale>;
  getSaleItems(saleId: string): Promise<SaleItem[]>;
  createSaleItem(saleItem: InsertSaleItem): Promise<SaleItem>;

  // Purchases
  getPurchases(): Promise<Purchase[]>;
  getPurchase(id: string): Promise<Purchase | undefined>;
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  getPurchaseItems(purchaseId: string): Promise<PurchaseItem[]>;
  createPurchaseItem(purchaseItem: InsertPurchaseItem): Promise<PurchaseItem>;

  // Dashboard metrics
  getDashboardMetrics(): Promise<{
    todaySales: number;
    pendingCredit: number;
    lowStockItems: number;
    totalCustomers: number;
  }>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private products: Map<string, Product> = new Map();
  private customers: Map<string, Customer> = new Map();
  private suppliers: Map<string, Supplier> = new Map();
  private sales: Map<string, Sale> = new Map();
  private saleItems: Map<string, SaleItem> = new Map();
  private purchases: Map<string, Purchase> = new Map();
  private purchaseItems: Map<string, PurchaseItem> = new Map();

  constructor() {
    this.seedData();
  }

  private seedData() {
    // Seed initial admin user
    const adminUser: User = {
      id: randomUUID(),
      username: "admin",
      password: "admin123", // In production, this should be hashed
      role: "admin"
    };
    this.users.set(adminUser.id, adminUser);

    // Seed sample products
    const sampleProducts: Product[] = [
      {
        id: randomUUID(),
        sku: "FRT-001",
        name: "Urea Fertilizer",
        brand: "Punjab Fertilizer",
        category: "fertilizer",
        packSize: "50kg",
        unit: "kg",
        price: "2500.00",
        stock: 142,
        minStock: 20,
        isActive: true
      },
      {
        id: randomUUID(),
        sku: "PST-025",
        name: "Pesticide ABC",
        brand: "Crop Guard",
        category: "pesticide",
        packSize: "1L",
        unit: "L",
        price: "1200.00",
        stock: 35,
        minStock: 10,
        isActive: true
      },
      {
        id: randomUUID(),
        sku: "SED-012",
        name: "Wheat Seeds",
        brand: "Quality Seeds",
        category: "seed",
        packSize: "25kg",
        unit: "kg",
        price: "600.00",
        stock: 89,
        minStock: 15,
        isActive: true
      },
      {
        id: randomUUID(),
        sku: "FRT-003",
        name: "DAP Fertilizer",
        brand: "FFC",
        category: "fertilizer",
        packSize: "50kg",
        unit: "kg",
        price: "3200.00",
        stock: 76,
        minStock: 25,
        isActive: true
      }
    ];

    sampleProducts.forEach(product => {
      this.products.set(product.id, product);
    });

    // Seed sample customers
    const sampleCustomers: Customer[] = [
      {
        id: randomUUID(),
        name: "Ahmad Khan",
        phone: "+92300987654",
        village: "Chichawatni",
        cnic: "12345-1234567-1",
        creditLimit: "50000.00",
        creditBalance: "12450.00",
        isActive: true
      },
      {
        id: randomUUID(),
        name: "Ali Farms",
        phone: "+92301234567",
        village: "Village B",
        cnic: "",
        creditLimit: "100000.00",
        creditBalance: "25600.00",
        isActive: true
      },
      {
        id: randomUUID(),
        name: "Malik Farms",
        phone: "+92302345678",
        village: "Village C",
        cnic: "54321-7654321-1",
        creditLimit: "75000.00",
        creditBalance: "8900.00",
        isActive: true
      }
    ];

    sampleCustomers.forEach(customer => {
      this.customers.set(customer.id, customer);
    });

    // Seed sample suppliers
    const sampleSuppliers: Supplier[] = [
      {
        id: randomUUID(),
        name: "Punjab Fertilizer Company",
        phone: "+92421234567",
        address: "Lahore, Punjab",
        ntn: "1234567-8",
        paymentTerms: "Net 30",
        isActive: true
      },
      {
        id: randomUUID(),
        name: "Engro Corporation",
        phone: "+92217654321",
        address: "Karachi, Sindh",
        ntn: "8765432-1",
        paymentTerms: "Net 15",
        isActive: true
      }
    ];

    sampleSuppliers.forEach(supplier => {
      this.suppliers.set(supplier.id, supplier);
    });
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id } as User;
    this.users.set(id, user);
    return user;
  }

  // Products
  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values()).filter(p => p.isActive);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { ...insertProduct, id } as Product;
    this.products.set(id, product);
    return product;
  }

  async updateProduct(id: string, productUpdate: Partial<Product>): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) return undefined;
    
    const updatedProduct = { ...product, ...productUpdate };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const product = this.products.get(id);
    if (!product) return false;
    
    product.isActive = false;
    this.products.set(id, product);
    return true;
  }

  // Customers
  async getCustomers(): Promise<Customer[]> {
    return Array.from(this.customers.values()).filter(c => c.isActive);
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    return this.customers.get(id);
  }

  async createCustomer(insertCustomer: InsertCustomer): Promise<Customer> {
    const id = randomUUID();
    const customer: Customer = { ...insertCustomer, id } as Customer;
    this.customers.set(id, customer);
    return customer;
  }

  async updateCustomer(id: string, customerUpdate: Partial<Customer>): Promise<Customer | undefined> {
    const customer = this.customers.get(id);
    if (!customer) return undefined;
    
    const updatedCustomer = { ...customer, ...customerUpdate };
    this.customers.set(id, updatedCustomer);
    return updatedCustomer;
  }

  async deleteCustomer(id: string): Promise<boolean> {
    const customer = this.customers.get(id);
    if (!customer) return false;
    
    customer.isActive = false;
    this.customers.set(id, customer);
    return true;
  }

  // Suppliers
  async getSuppliers(): Promise<Supplier[]> {
    return Array.from(this.suppliers.values()).filter(s => s.isActive);
  }

  async getSupplier(id: string): Promise<Supplier | undefined> {
    return this.suppliers.get(id);
  }

  async createSupplier(insertSupplier: InsertSupplier): Promise<Supplier> {
    const id = randomUUID();
    const supplier: Supplier = { ...insertSupplier, id } as Supplier;
    this.suppliers.set(id, supplier);
    return supplier;
  }

  async updateSupplier(id: string, supplierUpdate: Partial<Supplier>): Promise<Supplier | undefined> {
    const supplier = this.suppliers.get(id);
    if (!supplier) return undefined;
    
    const updatedSupplier = { ...supplier, ...supplierUpdate };
    this.suppliers.set(id, updatedSupplier);
    return updatedSupplier;
  }

  async deleteSupplier(id: string): Promise<boolean> {
    const supplier = this.suppliers.get(id);
    if (!supplier) return false;
    
    supplier.isActive = false;
    this.suppliers.set(id, supplier);
    return true;
  }

  // Sales
  async getSales(): Promise<Sale[]> {
    return Array.from(this.sales.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getSale(id: string): Promise<Sale | undefined> {
    return this.sales.get(id);
  }

  async createSale(insertSale: InsertSale): Promise<Sale> {
    const id = randomUUID();
    const sale: Sale = { 
      ...insertSale, 
      id, 
      createdAt: new Date()
    } as Sale;
    this.sales.set(id, sale);
    return sale;
  }

  async getSaleItems(saleId: string): Promise<SaleItem[]> {
    return Array.from(this.saleItems.values()).filter(item => item.saleId === saleId);
  }

  async createSaleItem(insertSaleItem: InsertSaleItem): Promise<SaleItem> {
    const id = randomUUID();
    const saleItem: SaleItem = { ...insertSaleItem, id };
    this.saleItems.set(id, saleItem);

    // Update product stock
    const product = this.products.get(insertSaleItem.productId);
    if (product) {
      product.stock -= insertSaleItem.quantity;
      this.products.set(product.id, product);
    }

    return saleItem;
  }

  // Purchases
  async getPurchases(): Promise<Purchase[]> {
    return Array.from(this.purchases.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getPurchase(id: string): Promise<Purchase | undefined> {
    return this.purchases.get(id);
  }

  async createPurchase(insertPurchase: InsertPurchase): Promise<Purchase> {
    const id = randomUUID();
    const purchase: Purchase = { 
      ...insertPurchase, 
      id, 
      createdAt: new Date()
    } as Purchase;
    this.purchases.set(id, purchase);
    return purchase;
  }

  async getPurchaseItems(purchaseId: string): Promise<PurchaseItem[]> {
    return Array.from(this.purchaseItems.values()).filter(item => item.purchaseId === purchaseId);
  }

  async createPurchaseItem(insertPurchaseItem: InsertPurchaseItem): Promise<PurchaseItem> {
    const id = randomUUID();
    const purchaseItem: PurchaseItem = { ...insertPurchaseItem, id };
    this.purchaseItems.set(id, purchaseItem);

    // Update product stock
    const product = this.products.get(insertPurchaseItem.productId);
    if (product) {
      product.stock += insertPurchaseItem.quantity;
      this.products.set(product.id, product);
    }

    return purchaseItem;
  }

  // Dashboard metrics
  async getDashboardMetrics(): Promise<{
    todaySales: number;
    pendingCredit: number;
    lowStockItems: number;
    totalCustomers: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todaySales = Array.from(this.sales.values())
      .filter(sale => new Date(sale.createdAt) >= today)
      .reduce((sum, sale) => sum + parseFloat(sale.total), 0);

    const pendingCredit = Array.from(this.customers.values())
      .reduce((sum, customer) => sum + parseFloat(customer.creditBalance), 0);

    const lowStockItems = Array.from(this.products.values())
      .filter(product => product.isActive && product.stock <= product.minStock)
      .length;

    const totalCustomers = Array.from(this.customers.values())
      .filter(customer => customer.isActive)
      .length;

    return {
      todaySales,
      pendingCredit,
      lowStockItems,
      totalCustomers
    };
  }
}

export const storage = new MemStorage();
