import { type Product, type InsertProduct } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Product operations
  getProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(
    id: string,
    product: InsertProduct
  ): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private products: Map<string, Product>;

  constructor() {
    this.products = new Map();
    this.seedData();
  }

  private seedData() {
    const sampleProducts: InsertProduct[] = [
      {
        name: 'MacBook Pro 16"',
        category: "Laptop",
        price: 2499 * 16000, // 39.984.000
        stock: 15,
        status: "active",
        description: "Powerful laptop with M3 Pro chip, 16GB RAM, 512GB SSD",
        image: "",
      },
      {
        name: "iPhone 15 Pro",
        category: "Smartphone",
        price: 999 * 16000, // 15.984.000
        stock: 8,
        status: "active",
        description:
          "Latest iPhone with A17 Pro chip, 256GB storage, titanium design",
        image: "",
      },
      {
        name: 'Samsung OLED TV 65"',
        category: "TV",
        price: 1899 * 16000, // 30.384.000
        stock: 12,
        status: "active",
        description: "4K OLED display with HDR10+, 120Hz refresh rate",
        image: "",
      },
      {
        name: "iPad Air",
        category: "Tablet",
        price: 599 * 16000, // 9.584.000
        stock: 5,
        status: "active",
        description: "10.9-inch display, M1 chip, 64GB storage",
        image: "",
      },
      {
        name: "Sony WH-1000XM5",
        category: "Headphones",
        price: 399 * 16000, // 6.384.000
        stock: 25,
        status: "active",
        description: "Premium noise-canceling wireless headphones",
        image: "",
      },
      {
        name: "Dell XPS 13",
        category: "Laptop",
        price: 1299 * 16000, // 20.784.000
        stock: 3,
        status: "active",
        description: "13.4-inch FHD+ display, Intel i7, 16GB RAM, 512GB SSD",
        image: "",
      },
      {
        name: "Canon EOS R6",
        category: "Camera",
        price: 2499 * 16000, // 39.984.000
        stock: 7,
        status: "active",
        description: "Full-frame mirrorless camera with 20MP sensor",
        image: "",
      },
      {
        name: "Samsung Galaxy S24",
        category: "Smartphone",
        price: 799 * 16000, // 12.784.000
        stock: 20,
        status: "active",
        description: "6.2-inch display, Snapdragon 8 Gen 3, 128GB storage",
        image: "",
      },
    ];

    sampleProducts.forEach((product) => {
      const id = randomUUID();
      this.products.set(id, { ...product, id });
    });
  }

  async getProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = { ...insertProduct, id };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(
    id: string,
    insertProduct: InsertProduct
  ): Promise<Product | undefined> {
    const existingProduct = this.products.get(id);
    if (!existingProduct) {
      return undefined;
    }
    const updatedProduct: Product = { ...insertProduct, id };
    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async deleteProduct(id: string): Promise<boolean> {
    return this.products.delete(id);
  }
}

export const storage = new MemStorage();
