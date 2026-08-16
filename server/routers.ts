import { COOKIE_NAME, SESSION_DURATION_MS } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { createSessionToken, toAuthenticatedUser } from "./_core/auth";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import bcrypt from "bcryptjs";
import { storagePut } from "./storage";

import { z } from "zod";
import * as db from "./db";
import { SECTIONS_DATA, REPORT_TYPES } from "@shared/sections";

const achievementFieldsSchema = z.object({
  title: z.string().min(1),
  field: z.string().optional(),
  objective: z.string().optional(),
  challenge: z.string().optional(),
  executionPlan: z.string().optional(),
  principalRole: z.string().optional(),
  team: z.string().optional(),
  results: z.string().optional(),
  impact: z.string().optional(),
  kpi: z.string().optional(),
  improvementOpportunities: z.string().optional(),
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    login: publicProcedure
      .input(
        z.object({
          username: z
            .string()
            .trim()
            .min(3)
            .max(64)
            .regex(/^[a-zA-Z0-9._-]+$/),
          password: z.string().min(8).max(128),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const user = await db.getUserByUsername(input.username);
        const passwordMatches = user
          ? await bcrypt.compare(input.password, user.passwordHash)
          : false;

        if (!user || !passwordMatches) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "اسم المستخدم أو كلمة المرور غير صحيحة",
          });
        }

        const token = await createSessionToken(user.id);
        ctx.res.cookie(COOKIE_NAME, token, {
          ...getSessionCookieOptions(ctx.req),
          maxAge: SESSION_DURATION_MS,
        });
        await db.updateLastSignedIn(user.id);
        return toAuthenticatedUser(user);
      }),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  files: router({
    upload: protectedProcedure
      .input(
        z.object({
          fileName: z.string().min(1).max(255),
          contentType: z.string().min(1).max(150),
          base64: z.string().min(1).max(14_000_000),
        })
      )
      .mutation(async ({ ctx, input }) => {
        if (!/^[A-Za-z0-9+/]*={0,2}$/.test(input.base64)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "بيانات الملف غير صالحة",
          });
        }
        const buffer = Buffer.from(input.base64, "base64");
        if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "حجم الملف يجب ألا يتجاوز 10 ميجابايت",
          });
        }

        const allowedTypes = new Set([
          "application/pdf",
          "image/jpeg",
          "image/png",
          "image/webp",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ]);
        if (!allowedTypes.has(input.contentType)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "نوع الملف غير مدعوم",
          });
        }

        return storagePut(
          `${ctx.user.id}/evidence/${input.fileName}`,
          buffer,
          input.contentType
        );
      }),
  }),

  // Principal Data Routes
  principal: router({
    getData: protectedProcedure.query(async ({ ctx }) => {
      return await db.getPrincipalData(ctx.user.id);
    }),

    upsert: protectedProcedure
      .input(
        z.object({
          fullName: z.string(),
          position: z.string().optional(),
          schoolName: z.string().optional(),
          yearsOfExperience: z.number().optional(),
          qualifications: z.string().optional(),
          contactEmail: z.string().email().optional(),
          contactPhone: z.string().optional(),
          profileImage: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.upsertPrincipalData(ctx.user.id, input);
      }),
  }),

  // Sections Routes
  sections: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getSectionsByUserId(ctx.user.id);
    }),

    initializeSections: protectedProcedure.mutation(async ({ ctx }) => {
      const existingSections = await db.getSectionsByUserId(ctx.user.id);
      if (existingSections.length > 0) {
        return existingSections;
      }

      const newSections = [];
      for (const section of SECTIONS_DATA) {
        const result = await db.createSection(ctx.user.id, {
          name: section.englishName,
          arabicName: section.arabicName,
          order: section.order,
          icon: section.icon,
          color: section.color,
          description: "",
        });
        newSections.push(result);
      }
      return newSections;
    }),
  }),

  // Achievements Routes
  achievements: router({
    list: protectedProcedure
      .input(z.object({ sectionId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getAchievementsBySection(ctx.user.id, input.sectionId);
      }),

    create: protectedProcedure
      .input(achievementFieldsSchema.extend({ sectionId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return await db.createAchievement(ctx.user.id, input);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          data: achievementFieldsSchema.partial(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.updateAchievement(ctx.user.id, input.id, input.data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return await db.deleteAchievement(ctx.user.id, input.id);
      }),
  }),

  // Partnerships Routes
  partnerships: router({
    list: protectedProcedure
      .input(z.object({ sectionId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getPartnershipsBySection(ctx.user.id, input.sectionId);
      }),

    create: protectedProcedure
      .input(
        z.object({
          sectionId: z.number(),
          partnerName: z.string(),
          partnershipType: z.string().optional(),
          objective: z.string().optional(),
          executionPlan: z.string().optional(),
          schoolRole: z.string().optional(),
          principalRole: z.string().optional(),
          results: z.string().optional(),
          impact: z.string().optional(),
          successIndicators: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.createPartnership(ctx.user.id, input);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          partnerName: z.string(),
          partnershipType: z.string().optional(),
          objective: z.string().optional(),
          executionPlan: z.string().optional(),
          schoolRole: z.string().optional(),
          principalRole: z.string().optional(),
          results: z.string().optional(),
          impact: z.string().optional(),
          successIndicators: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return await db.updatePartnership(ctx.user.id, id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return await db.deletePartnership(ctx.user.id, input.id);
      }),
  }),

  // Risk Management Routes
  risks: router({
    list: protectedProcedure
      .input(z.object({ sectionId: z.number() }))
      .query(async ({ ctx, input }) => {
        return await db.getRisksBySection(ctx.user.id, input.sectionId);
      }),

    create: protectedProcedure
      .input(
        z.object({
          sectionId: z.number(),
          riskNumber: z.string(),
          riskDescription: z.string(),
          riskType: z.string().optional(),
          probability: z.enum(["low", "medium", "high"]),
          impact: z.enum(["low", "medium", "high"]),
          severity: z.string().optional(),
          preventiveMeasures: z.string().optional(),
          treatmentPlan: z.string().optional(),
          responsible: z.string().optional(),
          reviewDate: z.date().optional(),
          riskStatus: z.enum(["open", "in_progress", "closed"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.createRisk(ctx.user.id, input);
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          riskNumber: z.string(),
          riskDescription: z.string(),
          riskType: z.string().optional(),
          probability: z.enum(["low", "medium", "high"]),
          impact: z.enum(["low", "medium", "high"]),
          severity: z.string().optional(),
          preventiveMeasures: z.string().optional(),
          treatmentPlan: z.string().optional(),
          responsible: z.string().optional(),
          reviewDate: z.date().optional(),
          riskStatus: z.enum(["open", "in_progress", "closed"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        return await db.updateRisk(ctx.user.id, id, data);
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return await db.deleteRisk(ctx.user.id, input.id);
      }),
  }),

  // Evidence Routes
  evidence: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getEvidenceByUser(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          achievementId: z.number().optional(),
          criteriaId: z.number().optional(),
          title: z.string(),
          description: z.string().optional(),
          evidenceType: z.enum(["file", "link", "text"]),
          fileUrl: z.string().optional(),
          externalLink: z.string().optional(),
          category: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.createEvidence(ctx.user.id, input);
      }),
  }),

  // KPI Routes
  kpis: router({
    list: protectedProcedure
      .input(z.object({ sectionId: z.number().optional() }))
      .query(async ({ ctx, input }) => {
        if (input.sectionId) {
          return await db.getKPIsBySection(ctx.user.id, input.sectionId);
        }
        return [];
      }),

    listAll: protectedProcedure.query(async ({ ctx }) => {
      return await db.getKPIsByUser(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          sectionId: z.number().optional(),
          name: z.string(),
          description: z.string().optional(),
          targetValue: z.string().optional(),
          currentValue: z.string().optional(),
          unit: z.string().optional(),
          status: z.enum(["on_track", "at_risk", "off_track"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.createKPI(ctx.user.id, input);
      }),
  }),

  // Reports Routes
  reports: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getReportsByUser(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          reportType: z.enum([
            "principal_achievement",
            "quality",
            "institutional_excellence",
            "award_submission",
          ]),
          title: z.string(),
          content: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const reportTypeData = REPORT_TYPES.find(
          (rt) => rt.id === input.reportType
        );
        return await db.createReport(ctx.user.id, {
          reportType: input.reportType as any,
          arabicReportType: reportTypeData?.arabicName || input.reportType,
          title: input.title,
          content: input.content,
        });
      }),
  }),

  // Updates Routes
  updates: router({
    recent: protectedProcedure
      .input(z.object({ limit: z.number().default(10) }))
      .query(async ({ ctx, input }) => {
        return await db.getRecentUpdates(ctx.user.id, input.limit);
      }),
  }),

  // File Status Routes
  fileStatus: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return await db.getFileStatus(ctx.user.id);
    }),

    update: protectedProcedure
      .input(
        z.object({
          completedSections: z.number().optional(),
          totalAchievements: z.number().optional(),
          totalEvidence: z.number().optional(),
          totalInitiatives: z.number().optional(),
          excellenceReadiness: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.createOrUpdateFileStatus(ctx.user.id, input);
      }),
  }),

  // PDF Export Routes
  export: router({
    excellenceFile: protectedProcedure.mutation(async ({ ctx }) => {
      // TODO: Generate comprehensive excellence file PDF
      return { success: true, message: "Excellence file PDF generated" };
    }),
  }),

  // Criteria Routes
  criteria: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return await db.getCriteriaByUser(ctx.user.id);
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string(),
          description: z.string().optional(),
          category: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return await db.createCriteria(ctx.user.id, input);
      }),
  }),
});

export type AppRouter = typeof appRouter;
