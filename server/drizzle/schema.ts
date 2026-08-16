import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  decimal,
  boolean,
  longtext,
} from "drizzle-orm/mysql-core";

/**
 * جداول قاعدة البيانات الأساسية لمنصة ملف إنجاز المديرة
 */

// جدول المستخدمين (موجود مسبقاً)
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).unique(),
  name: text("name"),
  username: varchar("username", { length: 64 }).notNull().unique(),
  email: varchar("email", { length: 320 }).unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  loginMethod: varchar("loginMethod", { length: 64 }).default("local").notNull(),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// جدول بيانات المديرة
export const principalData = mysqlTable("principal_data", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  fullName: varchar("fullName", { length: 255 }).notNull(),
  qualification: varchar("qualification", { length: 255 }),
  yearsOfExperience: int("yearsOfExperience"),
  jobTitle: varchar("jobTitle", { length: 255 }),
  schoolName: varchar("schoolName", { length: 255 }),
  educationDepartment: varchar("educationDepartment", { length: 255 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  contactPhone: varchar("contactPhone", { length: 20 }),
  profileImage: varchar("profileImage", { length: 512 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PrincipalData = typeof principalData.$inferSelect;
export type InsertPrincipalData = typeof principalData.$inferInsert;

// جدول الأقسام الرئيسية (22 قسم)
export const sections = mysqlTable("sections", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(), // اسم القسم
  arabicName: varchar("arabicName", { length: 255 }).notNull(), // الاسم العربي
  description: text("description"),
  order: int("order").notNull(), // ترتيب القسم
  icon: varchar("icon", { length: 100 }),
  color: varchar("color", { length: 20 }),
  completionPercentage: decimal("completionPercentage", { precision: 5, scale: 2 }).default("0"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Section = typeof sections.$inferSelect;
export type InsertSection = typeof sections.$inferInsert;

// جدول البطاقات العامة (تُستخدم لجميع الأقسام)
export const cards = mysqlTable("cards", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sectionId: int("sectionId").notNull(),
  cardType: varchar("cardType", { length: 100 }).notNull(), // نوع البطاقة (إنجاز، شراكة، مخاطر، إلخ)
  title: varchar("title", { length: 255 }).notNull(),
  data: longtext("data").notNull(), // JSON string يحتوي على بيانات البطاقة
  status: mysqlEnum("status", ["draft", "active", "archived"]).default("active"),
  completionPercentage: decimal("completionPercentage", { precision: 5, scale: 2 }).default("0"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Card = typeof cards.$inferSelect;
export type InsertCard = typeof cards.$inferInsert;

// جدول الإنجازات
export const achievements = mysqlTable("achievements", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sectionId: int("sectionId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  field: varchar("field", { length: 255 }),
  objective: text("objective"),
  challenge: text("challenge"),
  executionPlan: text("executionPlan"),
  principalRole: text("principalRole"),
  team: text("team"),
  results: text("results"),
  impact: text("impact"),
  kpi: text("kpi"),
  improvementOpportunities: text("improvementOpportunities"),
  status: mysqlEnum("status", ["draft", "active", "archived"]).default("active"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = typeof achievements.$inferInsert;

// جدول الشراكات
export const partnerships = mysqlTable("partnerships", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sectionId: int("sectionId").notNull(),
  partnerName: varchar("partnerName", { length: 255 }).notNull(),
  partnershipType: varchar("partnershipType", { length: 255 }),
  objective: text("objective"),
  executionPlan: text("executionPlan"),
  schoolRole: text("schoolRole"),
  principalRole: text("principalRole"),
  results: text("results"),
  impact: text("impact"),
  successIndicators: text("successIndicators"),
  status: mysqlEnum("status", ["draft", "active", "archived"]).default("active"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Partnership = typeof partnerships.$inferSelect;
export type InsertPartnership = typeof partnerships.$inferInsert;

// جدول إدارة المخاطر
export const riskManagement = mysqlTable("risk_management", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sectionId: int("sectionId").notNull(),
  riskNumber: varchar("riskNumber", { length: 50 }).notNull(),
  riskDescription: text("riskDescription").notNull(),
  riskType: varchar("riskType", { length: 255 }),
  probability: mysqlEnum("probability", ["low", "medium", "high"]).notNull(),
  impact: mysqlEnum("impact", ["low", "medium", "high"]).notNull(),
  severity: varchar("severity", { length: 50 }), // مستوى الخطورة
  preventiveMeasures: text("preventiveMeasures"),
  treatmentPlan: text("treatmentPlan"),
  responsible: varchar("responsible", { length: 255 }),
  reviewDate: timestamp("reviewDate"),
  riskStatus: mysqlEnum("riskStatus", ["open", "in_progress", "closed"]).default("open"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type RiskManagement = typeof riskManagement.$inferSelect;
export type InsertRiskManagement = typeof riskManagement.$inferInsert;

// جدول المعايير (للربط مع الشواهد)
export const criteria = mysqlTable("criteria", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  category: varchar("category", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Criteria = typeof criteria.$inferSelect;
export type InsertCriteria = typeof criteria.$inferInsert;

// جدول الشواهد
export const evidence = mysqlTable("evidence", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  achievementId: int("achievementId"),
  criteriaId: int("criteriaId"),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  evidenceType: mysqlEnum("evidenceType", ["file", "link", "text"]).notNull(),
  fileUrl: varchar("fileUrl", { length: 512 }),
  externalLink: varchar("externalLink", { length: 512 }),
  category: varchar("category", { length: 255 }),
  uploadedBy: varchar("uploadedBy", { length: 255 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Evidence = typeof evidence.$inferSelect;
export type InsertEvidence = typeof evidence.$inferInsert;

// جدول مؤشرات الأداء KPI
export const kpis = mysqlTable("kpis", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  sectionId: int("sectionId"),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  targetValue: decimal("targetValue", { precision: 10, scale: 2 }),
  currentValue: decimal("currentValue", { precision: 10, scale: 2 }),
  unit: varchar("unit", { length: 100 }),
  status: mysqlEnum("status", ["on_track", "at_risk", "off_track"]).default("on_track"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type KPI = typeof kpis.$inferSelect;
export type InsertKPI = typeof kpis.$inferInsert;

// جدول التقارير
export const reports = mysqlTable("reports", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  reportType: mysqlEnum("reportType", [
    "principal_achievement",
    "quality",
    "institutional_excellence",
    "award_submission"
  ]).notNull(),
  arabicReportType: varchar("arabicReportType", { length: 255 }).notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  content: longtext("content"),
  generatedDate: timestamp("generatedDate").defaultNow(),
  lastModified: timestamp("lastModified").defaultNow().onUpdateNow(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Report = typeof reports.$inferSelect;
export type InsertReport = typeof reports.$inferInsert;

// جدول التحديثات الأخيرة (للوحة القيادة)
export const updates = mysqlTable("updates", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  updateType: varchar("updateType", { length: 100 }).notNull(), // achievement, partnership, evidence, etc
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  relatedId: int("relatedId"), // ID of the related entity
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Update = typeof updates.$inferSelect;
export type InsertUpdate = typeof updates.$inferInsert;

// جدول حالة الملف (للوحة القيادة)
export const fileStatus = mysqlTable("file_status", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  totalSections: int("totalSections").default(22),
  completedSections: int("completedSections").default(0),
  totalAchievements: int("totalAchievements").default(0),
  totalEvidence: int("totalEvidence").default(0),
  totalInitiatives: int("totalInitiatives").default(0),
  excellenceReadiness: decimal("excellenceReadiness", { precision: 5, scale: 2 }).default("0"),
  lastUpdated: timestamp("lastUpdated").defaultNow().onUpdateNow(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FileStatus = typeof fileStatus.$inferSelect;
export type InsertFileStatus = typeof fileStatus.$inferInsert;
