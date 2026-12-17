import { pgTable, text, integer, serial, boolean, timestamp, jsonb, index } from "drizzle-orm/pg-core";

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" }).notNull().defaultNow();

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  mustChangePassword: boolean("must_change_password").notNull().default(true),
  createdAt: ts("created_at"),
});

export const sessions = pgTable("sessions", {
  // guardamos apenas o hash SHA-256 do token; o token em si fica só no cookie
  id: text("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true, mode: "date" }).notNull(),
  createdAt: ts("created_at"),
});

/** Tentativas usadas para limitar login repetido e envio de formulários (anti-spam). */
export const attempts = pgTable(
  "attempts",
  {
    id: serial("id").primaryKey(),
    kind: text("kind").notNull(), // "login" | "lead"
    key: text("key").notNull(), // IP (hash) ou e-mail
    success: boolean("success").notNull().default(false),
    createdAt: ts("created_at"),
  },
  (t) => [index("attempts_kind_key_idx").on(t.kind, t.key, t.createdAt)],
);

export type Photo = { url: string; thumb: string; og: string };

export const vehicles = pgTable(
  "vehicles",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    brand: text("brand").notNull(),
    model: text("model").notNull(),
    version: text("version").notNull().default(""),
    yearManufacture: integer("year_manufacture").notNull(),
    yearModel: integer("year_model").notNull(),
    price: integer("price").notNull(), // em reais
    km: integer("km").notNull(),
    transmission: text("transmission").notNull(),
    fuel: text("fuel").notNull(),
    color: text("color").notNull().default(""),
    doors: integer("doors"),
    plateEnd: text("plate_end"),
    options: jsonb("options").$type<string[]>().notNull().default([]),
    description: text("description").notNull().default(""),
    photos: jsonb("photos").$type<Photo[]>().notNull().default([]),
    featured: boolean("featured").notNull().default(false),
    status: text("status", { enum: ["disponivel", "reservado", "vendido"] })
      .notNull()
      .default("disponivel"),
    isExample: boolean("is_example").notNull().default(false),
    downPayment: integer("down_payment"),
    installmentValue: integer("installment_value"),
    installmentCount: integer("installment_count"),
    createdAt: ts("created_at"),
    updatedAt: ts("updated_at"),
    createdBy: text("created_by"),
    updatedBy: text("updated_by"),
  },
  (t) => [index("vehicles_status_idx").on(t.status)],
);

export const auditLog = pgTable("audit_log", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  userName: text("user_name").notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  summary: text("summary").notNull(),
  createdAt: ts("created_at"),
});

export const leads = pgTable("leads", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // "avaliacao"
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  data: jsonb("data").$type<Record<string, string>>().notNull().default({}),
  read: boolean("read").notNull().default(false),
  createdAt: ts("created_at"),
});

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export type Vehicle = typeof vehicles.$inferSelect;
export type NewVehicle = typeof vehicles.$inferInsert;
export type User = typeof users.$inferSelect;
export type Lead = typeof leads.$inferSelect;
