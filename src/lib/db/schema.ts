import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

const now = () => new Date();

export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  mustChangePassword: integer("must_change_password", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
});

export const sessions = sqliteTable("sessions", {
  // guardamos apenas o hash SHA-256 do token; o token em si fica só no cookie
  id: text("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
});

/** Tentativas usadas para limitar login repetido e envio de formulários (anti-spam). */
export const attempts = sqliteTable(
  "attempts",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    kind: text("kind").notNull(), // "login" | "lead"
    key: text("key").notNull(), // IP (hash) ou e-mail
    success: integer("success", { mode: "boolean" }).notNull().default(false),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
  },
  (t) => [index("attempts_kind_key_idx").on(t.kind, t.key, t.createdAt)],
);

export type Photo = { url: string; thumb: string; og: string };

export const vehicles = sqliteTable(
  "vehicles",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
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
    options: text("options", { mode: "json" }).$type<string[]>().notNull().default([]),
    description: text("description").notNull().default(""),
    photos: text("photos", { mode: "json" }).$type<Photo[]>().notNull().default([]),
    featured: integer("featured", { mode: "boolean" }).notNull().default(false),
    status: text("status", { enum: ["disponivel", "reservado", "vendido"] })
      .notNull()
      .default("disponivel"),
    isExample: integer("is_example", { mode: "boolean" }).notNull().default(false),
    downPayment: integer("down_payment"),
    installmentValue: integer("installment_value"),
    installmentCount: integer("installment_count"),
    createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
    updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(now),
    createdBy: text("created_by"),
    updatedBy: text("updated_by"),
  },
  (t) => [index("vehicles_status_idx").on(t.status)],
);

export const auditLog = sqliteTable("audit_log", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id"),
  userName: text("user_name").notNull(),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  summary: text("summary").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
});

export const leads = sqliteTable("leads", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  type: text("type").notNull(), // "avaliacao"
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  data: text("data", { mode: "json" }).$type<Record<string, string>>().notNull().default({}),
  read: integer("read", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(now),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export type Vehicle = typeof vehicles.$inferSelect;
export type NewVehicle = typeof vehicles.$inferInsert;
export type User = typeof users.$inferSelect;
export type Lead = typeof leads.$inferSelect;
