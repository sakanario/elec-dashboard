import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProductSchema } from "@shared/schema";
import { fromZodError } from "zod-validation-error";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for image uploads
const uploadDir = path.join(process.cwd(), "uploads", "products");

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage_multer = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage_multer,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(
      path.extname(file.originalname).toLowerCase()
    );
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error("Only image files are allowed!"));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded images with security validation
  app.use("/uploads", (req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    
    // Security: Prevent directory traversal
    const uploadsRoot = path.join(process.cwd(), "uploads");
    const relativePath = req.path.startsWith('/') ? req.path.slice(1) : req.path;
    const requestedPath = path.normalize(path.join(uploadsRoot, relativePath));
    
    // Validate path is within uploads directory using relative path check
    const relativeToRoot = path.relative(uploadsRoot, requestedPath);
    if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) {
      return res.status(403).json({ message: "Access denied" });
    }
    
    if (!fs.existsSync(requestedPath)) {
      return res.status(404).json({ message: "File not found" });
    }
    
    const ext = path.extname(requestedPath).toLowerCase();
    const mimeTypes: Record<string, string> = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
    };
    res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
    res.sendFile(requestedPath);
  });

  // Get all products with search, filter, and pagination
  app.get("/api/products", async (req, res) => {
    try {
      const { search = "", category = "all", page = "1", limit = "1000" } = req.query;
      
      let products = await storage.getProducts();

      // Apply search filter
      if (search && typeof search === "string") {
        const searchLower = search.toLowerCase();
        products = products.filter(
          (p) =>
            p.name.toLowerCase().includes(searchLower) ||
            p.category.toLowerCase().includes(searchLower)
        );
      }

      // Apply category filter
      if (category && category !== "all" && typeof category === "string") {
        products = products.filter((p) => p.category === category);
      }

      // Calculate pagination
      const pageNum = parseInt(page as string, 10) || 1;
      const limitNum = parseInt(limit as string, 10) || 1000;
      const totalProducts = products.length;
      const totalPages = Math.ceil(totalProducts / limitNum);
      const startIndex = (pageNum - 1) * limitNum;
      const endIndex = startIndex + limitNum;

      const paginatedProducts = products.slice(startIndex, endIndex);

      res.json({
        products: paginatedProducts,
        pagination: {
          page: pageNum,
          limit: limitNum,
          totalProducts,
          totalPages,
        },
      });
    } catch (error) {
      console.error("Error fetching products:", error);
      res.status(500).json({ message: "Failed to fetch products" });
    }
  });

  // Get single product
  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      console.error("Error fetching product:", error);
      res.status(500).json({ message: "Failed to fetch product" });
    }
  });

  // Create product with image upload
  app.post("/api/products", upload.single("image"), async (req, res) => {
    try {
      // Parse form data
      const formData = {
        ...req.body,
        price: req.body.price,
        stock: req.body.stock,
      };

      // Add image path if file was uploaded
      if (req.file) {
        formData.image = `/uploads/products/${req.file.filename}`;
      }

      // Security: Validate image path if provided
      if (formData.image) {
        // Reject external URLs (case-insensitive check)
        const imageLower = formData.image.toLowerCase();
        if (imageLower.startsWith('http://') || imageLower.startsWith('https://') || imageLower.startsWith('//')) {
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          return res.status(400).json({ message: "External image URLs are not allowed" });
        }
        
        // Validate path is within uploads/products specifically
        const productsRoot = path.join(process.cwd(), "uploads", "products");
        const relativePath = formData.image.startsWith('/') ? formData.image.slice(1) : formData.image;
        const imagePath = path.normalize(path.join(process.cwd(), relativePath));
        const relativeToProducts = path.relative(productsRoot, imagePath);
        
        if (relativeToProducts.startsWith('..') || path.isAbsolute(relativeToProducts)) {
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          return res.status(400).json({ message: "Image path must be within /uploads/products/" });
        }
      }

      const result = insertProductSchema.safeParse(formData);
      if (!result.success) {
        // Clean up uploaded file if validation fails
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }

      const product = await storage.createProduct({
        ...result.data,
        price: result.data.price.toString(),
      });
      res.status(201).json(product);
    } catch (error) {
      console.error("Error creating product:", error);
      // Clean up uploaded file if error occurs
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ message: "Failed to create product" });
    }
  });

  // Update product with image upload
  app.put("/api/products/:id", upload.single("image"), async (req, res) => {
    try {
      // Get existing product to potentially delete old image
      const existingProduct = await storage.getProduct(req.params.id);
      if (!existingProduct) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        return res.status(404).json({ message: "Product not found" });
      }

      // Parse form data
      const formData = {
        ...req.body,
        price: req.body.price,
        stock: req.body.stock,
      };

      // Add new image path or keep existing
      if (req.file) {
        formData.image = `/uploads/products/${req.file.filename}`;
        
        // Delete old image if it exists and is different
        if (existingProduct.image && existingProduct.image.startsWith("/uploads/")) {
          const uploadsRoot = path.join(process.cwd(), "uploads");
          const relativePath = existingProduct.image.startsWith('/') ? existingProduct.image.slice(1) : existingProduct.image;
          const oldImagePath = path.normalize(path.join(process.cwd(), relativePath));
          
          // Security: Validate path is within uploads directory
          const relativeToRoot = path.relative(uploadsRoot, oldImagePath);
          if (!relativeToRoot.startsWith('..') && !path.isAbsolute(relativeToRoot) && fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        }
      } else if (req.body.image) {
        formData.image = req.body.image;
      }

      // Security: Validate new image path if provided
      if (formData.image) {
        // Reject external URLs (case-insensitive check)
        const imageLower = formData.image.toLowerCase();
        if (imageLower.startsWith('http://') || imageLower.startsWith('https://') || imageLower.startsWith('//')) {
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          return res.status(400).json({ message: "External image URLs are not allowed" });
        }
        
        // Validate path is within uploads/products specifically
        const productsRoot = path.join(process.cwd(), "uploads", "products");
        const relativePath = formData.image.startsWith('/') ? formData.image.slice(1) : formData.image;
        const imagePath = path.normalize(path.join(process.cwd(), relativePath));
        const relativeToProducts = path.relative(productsRoot, imagePath);
        
        if (relativeToProducts.startsWith('..') || path.isAbsolute(relativeToProducts)) {
          if (req.file) {
            fs.unlinkSync(req.file.path);
          }
          return res.status(400).json({ message: "Image path must be within /uploads/products/" });
        }
      }

      const result = insertProductSchema.safeParse(formData);
      if (!result.success) {
        if (req.file) {
          fs.unlinkSync(req.file.path);
        }
        const validationError = fromZodError(result.error);
        return res.status(400).json({ message: validationError.message });
      }

      const product = await storage.updateProduct(req.params.id, {
        ...result.data,
        price: result.data.price.toString(),
      });
      
      res.json(product);
    } catch (error) {
      console.error("Error updating product:", error);
      if (req.file) {
        fs.unlinkSync(req.file.path);
      }
      res.status(500).json({ message: "Failed to update product" });
    }
  });

  // Delete product
  app.delete("/api/products/:id", async (req, res) => {
    try {
      // Get product to delete its image
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ message: "Product not found" });
      }

      // Delete image file if it exists
      if (product.image && product.image.startsWith("/uploads/")) {
        const uploadsRoot = path.join(process.cwd(), "uploads");
        const relativePath = product.image.startsWith('/') ? product.image.slice(1) : product.image;
        const imagePath = path.normalize(path.join(process.cwd(), relativePath));
        
        // Security: Validate path is within uploads directory
        const relativeToRoot = path.relative(uploadsRoot, imagePath);
        if (!relativeToRoot.startsWith('..') && !path.isAbsolute(relativeToRoot) && fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      }

      const deleted = await storage.deleteProduct(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Product not found" });
      }
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting product:", error);
      res.status(500).json({ message: "Failed to delete product" });
    }
  });

  // Get dashboard statistics
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const productsData = await storage.getProducts();
      
      const totalProducts = productsData.length;
      const activeProducts = productsData.filter(p => p.status === "active").length;
      const lowStockProducts = productsData.filter(p => p.stock < 10).length;
      
      const categoryCount = productsData.reduce((acc, product) => {
        acc[product.category] = (acc[product.category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const stats = {
        totalProducts,
        activeProducts,
        lowStockProducts,
        categoryCount,
        categories: Object.keys(categoryCount).length,
      };

      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
