import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const products = pgTable("products", {
  id: varchar("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  category: text("category").notNull(),
  price: integer("price").notNull(),
  stock: integer("stock").notNull().default(0),
  status: text("status").notNull().default("active"),
  description: text("description").notNull().default(""), // 💙 tambahkan default string kosong
  image: text("image").notNull().default(""),
});

export const insertProductSchema = createInsertSchema(products)
  .omit({
    id: true,
  })
  .extend({
    name: z.string().min(1, "Product name is required"),
    category: z.string().min(1, "Category is required"),
    price: z.coerce.number().positive("Price must be greater than 0"),
    stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
    status: z.enum(["active", "inactive"]).default("active"),
    description: z.string().default(""),
    image: z.string().default(""),
  });

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;

export const categories = [
  "Laptop",
  "Smartphone",
  "TV",
  "Tablet",
  "Headphones",
  "Camera",
  "Smartwatch",
  "Gaming Console",
] as const;

export type Category = (typeof categories)[number];
