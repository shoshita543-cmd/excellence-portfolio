import { eq, and, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  users,
  principalData,
  sections,
  achievements,
  partnerships,
  riskManagement,
  evidence,
  criteria,
  kpis,
  reports,
  updates,
  fileStatus,
} from "../drizzle/schema";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[Database] Failed to connect:", error);
      } else {
        console.warn("[Database] Failed to initialize connection");
      }
      _db = null;
    }
  }
  return _db;
}

export async function checkDatabaseConnection() {
  const db = await getDb();
  if (!db) return false;
  try {
    await db.execute(sql`SELECT 1`);
    return true;
  } catch {
    return false;
  }
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result[0];
}

export async function getUserByUsername(username: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(users)
    .where(eq(users.username, username.trim().toLowerCase()))
    .limit(1);
  return result[0];
}

export async function createLocalUser(input: {
  name: string;
  username: string;
  email?: string;
  passwordHash: string;
  role?: "user" | "admin";
}) {
  const db = await getDb();
  if (!db) throw new Error("Database is not configured");
  const username = input.username.trim().toLowerCase();
  const email = input.email?.trim().toLowerCase() || null;
  await db.insert(users).values({
    openId: null,
    name: input.name.trim(),
    username,
    email,
    passwordHash: input.passwordHash,
    loginMethod: "local",
    role: input.role ?? "user",
    lastSignedIn: new Date(),
  });
  return getUserByUsername(username);
}

export async function updateLastSignedIn(userId: number) {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, userId));
}

export async function countUsers() {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db.select({ id: users.id }).from(users);
  return rows.length;
}

// Principal Data Functions
export async function getPrincipalData(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(principalData)
    .where(eq(principalData.userId, userId))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function upsertPrincipalData(
  userId: number,
  data: Omit<typeof principalData.$inferInsert, "userId">
) {
  const db = await getDb();
  if (!db) return null;
  const existing = await getPrincipalData(userId);
  if (existing) {
    await db
      .update(principalData)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(principalData.userId, userId));
    return { ...existing, ...data };
  } else {
    const result = await db
      .insert(principalData)
      .values({ userId, ...data } as any);
    return { userId, ...data };
  }
}

// Sections Functions
export async function getSectionsByUserId(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(sections)
    .where(eq(sections.userId, userId))
    .orderBy(sections.order);
}

export async function createSection(
  userId: number,
  data: Omit<typeof sections.$inferInsert, "userId" | "id">
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .insert(sections)
    .values({ userId, ...data } as any);
  return result;
}

// Achievements Functions
export async function getAchievementsBySection(userId: number, sectionId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(achievements)
    .where(
      and(
        eq(achievements.userId, userId),
        eq(achievements.sectionId, sectionId)
      )
    );
}

export async function createAchievement(
  userId: number,
  data: Omit<typeof achievements.$inferInsert, "userId" | "id">
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .insert(achievements)
    .values({ userId, ...data } as any);
  return result;
}

export async function updateAchievement(
  userId: number,
  id: number,
  data: Partial<
    Omit<
      typeof achievements.$inferInsert,
      "userId" | "id" | "sectionId" | "createdAt" | "updatedAt"
    >
  >
) {
  const db = await getDb();
  if (!db) return null;
  return await db
    .update(achievements)
    .set({ ...data, updatedAt: new Date() })
    .where(
      and(eq(achievements.id, id), eq(achievements.userId, userId))
    );
}

export async function deleteAchievement(userId: number, id: number) {
  const db = await getDb();
  if (!db) return null;
  return await db
    .delete(achievements)
    .where(
      and(eq(achievements.id, id), eq(achievements.userId, userId))
    );
}

// Partnerships Functions
export async function getPartnershipsBySection(
  userId: number,
  sectionId: number
) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(partnerships)
    .where(
      and(eq(partnerships.userId, userId), eq(partnerships.sectionId, sectionId))
    );
}

export async function createPartnership(
  userId: number,
  data: Omit<typeof partnerships.$inferInsert, "userId" | "id">
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .insert(partnerships)
    .values({ userId, ...data } as any);
  return result;
}

export async function updatePartnership(
  userId: number,
  id: number,
  data: Partial<
    Omit<typeof partnerships.$inferInsert, "userId" | "id" | "sectionId">
  >
) {
  const db = await getDb();
  if (!db) return null;
  return await db
    .update(partnerships)
    .set(data)
    .where(and(eq(partnerships.id, id), eq(partnerships.userId, userId)));
}

export async function deletePartnership(userId: number, id: number) {
  const db = await getDb();
  if (!db) return null;
  return await db
    .delete(partnerships)
    .where(and(eq(partnerships.id, id), eq(partnerships.userId, userId)));
}

// Risk Management Functions
export async function getRisksBySection(userId: number, sectionId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(riskManagement)
    .where(
      and(
        eq(riskManagement.userId, userId),
        eq(riskManagement.sectionId, sectionId)
      )
    );
}

export async function createRisk(
  userId: number,
  data: Omit<typeof riskManagement.$inferInsert, "userId" | "id">
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .insert(riskManagement)
    .values({ userId, ...data } as any);
  return result;
}

export async function updateRisk(
  userId: number,
  id: number,
  data: Partial<
    Omit<typeof riskManagement.$inferInsert, "userId" | "id" | "sectionId">
  >
) {
  const db = await getDb();
  if (!db) return null;
  return await db
    .update(riskManagement)
    .set(data)
    .where(
      and(eq(riskManagement.id, id), eq(riskManagement.userId, userId))
    );
}

export async function deleteRisk(userId: number, id: number) {
  const db = await getDb();
  if (!db) return null;
  return await db
    .delete(riskManagement)
    .where(
      and(eq(riskManagement.id, id), eq(riskManagement.userId, userId))
    );
}

// Evidence Functions
export async function getEvidenceByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(evidence)
    .where(eq(evidence.userId, userId))
    .orderBy(desc(evidence.createdAt));
}

export async function createEvidence(
  userId: number,
  data: Omit<typeof evidence.$inferInsert, "userId" | "id">
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(evidence).values({ userId, ...data } as any);
  return result;
}

// KPI Functions
export async function getKPIsBySection(userId: number, sectionId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(kpis)
    .where(and(eq(kpis.userId, userId), eq(kpis.sectionId, sectionId)))
    .orderBy(desc(kpis.updatedAt));
}

export async function getKPIsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(kpis)
    .where(eq(kpis.userId, userId))
    .orderBy(desc(kpis.updatedAt));
}

export async function createKPI(
  userId: number,
  data: Omit<typeof kpis.$inferInsert, "userId" | "id">
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(kpis).values({ userId, ...data } as any);
  return result;
}

// Reports Functions
export async function getReportsByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(reports).where(eq(reports.userId, userId));
}

export async function createReport(
  userId: number,
  data: Omit<typeof reports.$inferInsert, "userId" | "id">
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(reports).values({ userId, ...data } as any);
  return result;
}

// Updates Functions
export async function getRecentUpdates(userId: number, limit: number = 10) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(updates)
    .where(eq(updates.userId, userId))
    .orderBy(updates.createdAt)
    .limit(limit);
}

export async function createUpdate(
  userId: number,
  data: Omit<typeof updates.$inferInsert, "userId" | "id">
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(updates).values({ userId, ...data } as any);
  return result;
}

// File Status Functions
export async function getFileStatus(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select()
    .from(fileStatus)
    .where(eq(fileStatus.userId, userId))
    .limit(1);
  return result.length > 0 ? result[0] : null;
}

export async function createOrUpdateFileStatus(
  userId: number,
  data: Partial<Omit<typeof fileStatus.$inferInsert, "userId" | "id">>
) {
  const db = await getDb();
  if (!db) return null;
  const existing = await getFileStatus(userId);
  if (existing) {
    await db
      .update(fileStatus)
      .set({ ...data, lastUpdated: new Date() })
      .where(eq(fileStatus.userId, userId));
    return { ...existing, ...data };
  } else {
    const result = await db
      .insert(fileStatus)
      .values({ userId, ...data } as any);
    return result;
  }
}

// Criteria Functions
export async function getCriteriaByUser(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(criteria).where(eq(criteria.userId, userId));
}

export async function createCriteria(
  userId: number,
  data: Omit<typeof criteria.$inferInsert, "userId" | "id">
) {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .insert(criteria)
    .values({ userId, ...data } as any);
  return result;
}
