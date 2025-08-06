import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, decimal, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Enums for better type safety
export const userTypeEnum = pgEnum('user_type', ['professional', 'client']);
export const appointmentStatusEnum = pgEnum('appointment_status', ['pending', 'confirmed', 'completed', 'cancelled']);
export const serviceCategoryEnum = pgEnum('service_category', ['corte', 'coloracao', 'manicure', 'estetica', 'massagem']);
export const dayOfWeekEnum = pgEnum('day_of_week', ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']);

// Users table - handles both professionals and clients
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  userType: userTypeEnum("user_type").notNull(),
  phone: text("phone"),
  cpf: text("cpf"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Services table - stores all services offered by professionals
export const services = pgTable("services", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  professionalId: varchar("professional_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description"),
  category: serviceCategoryEnum("category").notNull(),
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  duration: integer("duration").notNull(), // in minutes
  discount: integer("discount").default(0), // percentage
  allowMultipleClients: boolean("allow_multiple_clients").default(false),
  maxClients: integer("max_clients").default(1),
  preparationTime: integer("preparation_time").default(0), // in minutes
  cleanupTime: integer("cleanup_time").default(0), // in minutes
  imageUrl: text("image_url"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// Work schedules/expediente - defines when professionals work
export const workSchedules = pgTable("work_schedules", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  professionalId: varchar("professional_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  dayOfWeek: dayOfWeekEnum("day_of_week").notNull(),
  isWorking: boolean("is_working").default(true),
  startTime: text("start_time"), // format: "HH:MM"
  endTime: text("end_time"), // format: "HH:MM"
});

// Break times - defines breaks during work days
export const breakTimes = pgTable("break_times", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  workScheduleId: varchar("work_schedule_id").notNull().references(() => workSchedules.id, { onDelete: "cascade" }),
  name: text("name").notNull(), // e.g., "Almoço"
  startTime: text("start_time").notNull(), // format: "HH:MM"
  endTime: text("end_time").notNull(), // format: "HH:MM"
});

// Appointments table - stores all appointments
export const appointments = pgTable("appointments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  professionalId: varchar("professional_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  clientId: varchar("client_id").references(() => users.id, { onDelete: "set null" }),
  serviceId: varchar("service_id").notNull().references(() => services.id, { onDelete: "cascade" }),
  
  // Client information (stored even if clientId is null for manual bookings)
  clientName: text("client_name").notNull(),
  clientPhone: text("client_phone").notNull(),
  clientEmail: text("client_email"),
  clientCpf: text("client_cpf"),
  
  appointmentDate: text("appointment_date").notNull(), // format: "YYYY-MM-DD"
  startTime: text("start_time").notNull(), // format: "HH:MM"
  endTime: text("end_time").notNull(), // format: "HH:MM"
  status: appointmentStatusEnum("status").default('pending'),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas for forms
export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  password: true,
  name: true,
  userType: true,
  phone: true,
  cpf: true,
});

export const insertServiceSchema = createInsertSchema(services).omit({
  id: true,
  professionalId: true,
  createdAt: true,
});

export const insertWorkScheduleSchema = createInsertSchema(workSchedules).omit({
  id: true,
  professionalId: true,
});

export const insertBreakTimeSchema = createInsertSchema(breakTimes).omit({
  id: true,
  workScheduleId: true,
});

export const insertAppointmentSchema = createInsertSchema(appointments).omit({
  id: true,
  professionalId: true,
  createdAt: true,
});

// Types for frontend
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Service = typeof services.$inferSelect;
export type InsertService = z.infer<typeof insertServiceSchema>;

export type WorkSchedule = typeof workSchedules.$inferSelect;
export type InsertWorkSchedule = z.infer<typeof insertWorkScheduleSchema>;

export type BreakTime = typeof breakTimes.$inferSelect;
export type InsertBreakTime = z.infer<typeof insertBreakTimeSchema>;

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;

// Extended types with relations
export type ServiceWithDetails = Service & {
  professional: User;
};

export type AppointmentWithDetails = Appointment & {
  service: Service;
  client?: User;
  professional: User;
};

export type WorkScheduleWithBreaks = WorkSchedule & {
  breaks: BreakTime[];
};
