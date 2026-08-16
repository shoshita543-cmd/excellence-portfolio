/**
 * الأقسام الـ 22 لملف إنجاز المديرة
 */

export const SECTIONS_DATA = [
  {
    id: 1,
    arabicName: "بيانات المديرة",
    englishName: "principal_data",
    order: 1,
    icon: "User",
    color: "#1a3a52",
  },
  {
    id: 2,
    arabicName: "الرؤية والرسالة والتخطيط الاستراتيجي",
    englishName: "vision_mission_strategic",
    order: 2,
    icon: "Target",
    color: "#1a3a52",
  },
  {
    id: 3,
    arabicName: "الخطة التشغيلية",
    englishName: "operational_plan",
    order: 3,
    icon: "ClipboardList",
    color: "#1a3a52",
  },
  {
    id: 4,
    arabicName: "الإنجازات الإدارية",
    englishName: "administrative_achievements",
    order: 4,
    icon: "Award",
    color: "#1a3a52",
  },
  {
    id: 5,
    arabicName: "التميز المؤسسي وجودة الأداء",
    englishName: "institutional_excellence",
    order: 5,
    icon: "Star",
    color: "#1a3a52",
  },
  {
    id: 6,
    arabicName: "إدارة العمليات و ISO",
    englishName: "process_management_iso",
    order: 6,
    icon: "Settings",
    color: "#1a3a52",
  },
  {
    id: 7,
    arabicName: "نواتج التعلم",
    englishName: "learning_outcomes",
    order: 7,
    icon: "BookOpen",
    color: "#1a3a52",
  },
  {
    id: 8,
    arabicName: "تمكين العاملين",
    englishName: "employee_empowerment",
    order: 8,
    icon: "Users",
    color: "#1a3a52",
  },
  {
    id: 9,
    arabicName: "تمكين الطالبات",
    englishName: "student_empowerment",
    order: 9,
    icon: "Graduation",
    color: "#1a3a52",
  },
  {
    id: 10,
    arabicName: "الإبداع والابتكار",
    englishName: "creativity_innovation",
    order: 10,
    icon: "Lightbulb",
    color: "#1a3a52",
  },
  {
    id: 11,
    arabicName: "البحوث والدراسات",
    englishName: "research_studies",
    order: 11,
    icon: "Microscope",
    color: "#1a3a52",
  },
  {
    id: 12,
    arabicName: "نقل الخبرات والممارسات المتميزة",
    englishName: "knowledge_transfer",
    order: 12,
    icon: "Share2",
    color: "#1a3a52",
  },
  {
    id: 13,
    arabicName: "تطوير البيئة المدرسية",
    englishName: "school_environment",
    order: 13,
    icon: "Building",
    color: "#1a3a52",
  },
  {
    id: 14,
    arabicName: "الشراكات",
    englishName: "partnerships",
    order: 14,
    icon: "Handshake",
    color: "#1a3a52",
  },
  {
    id: 15,
    arabicName: "الإنجازات المجتمعية",
    englishName: "community_achievements",
    order: 15,
    icon: "Heart",
    color: "#1a3a52",
  },
  {
    id: 16,
    arabicName: "المشاركات الوطنية",
    englishName: "national_participation",
    order: 16,
    icon: "Flag",
    color: "#1a3a52",
  },
  {
    id: 17,
    arabicName: "إدارة المخاطر",
    englishName: "risk_management",
    order: 17,
    icon: "AlertTriangle",
    color: "#1a3a52",
  },
  {
    id: 18,
    arabicName: "التحسين المستمر PDCA",
    englishName: "continuous_improvement",
    order: 18,
    icon: "RefreshCw",
    color: "#1a3a52",
  },
  {
    id: 19,
    arabicName: "مركز الشواهد",
    englishName: "evidence_center",
    order: 19,
    icon: "FileText",
    color: "#1a3a52",
  },
  {
    id: 20,
    arabicName: "مؤشرات الأداء KPI",
    englishName: "kpi",
    order: 20,
    icon: "BarChart3",
    color: "#1a3a52",
  },
  {
    id: 21,
    arabicName: "التقارير",
    englishName: "reports",
    order: 21,
    icon: "FileCheck",
    color: "#1a3a52",
  },
  {
    id: 22,
    arabicName: "ملف الجائزة النهائي",
    englishName: "final_award_file",
    order: 22,
    icon: "Trophy",
    color: "#1a3a52",
  },
];

export const REPORT_TYPES = [
  {
    id: "principal_achievement",
    arabicName: "تقرير إنجاز المديرة",
  },
  {
    id: "quality",
    arabicName: "تقرير الجودة",
  },
  {
    id: "institutional_excellence",
    arabicName: "تقرير التميز المؤسسي",
  },
  {
    id: "award_submission",
    arabicName: "ملف التقديم للجائزة",
  },
];

export const CARD_TYPES = {
  ACHIEVEMENT: "achievement",
  PARTNERSHIP: "partnership",
  RISK: "risk",
  INITIATIVE: "initiative",
  EVIDENCE: "evidence",
  KPI: "kpi",
  GENERAL: "general",
};

export const STATUS_OPTIONS = {
  DRAFT: "draft",
  ACTIVE: "active",
  ARCHIVED: "archived",
};

export const RISK_PROBABILITY = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
};

export const RISK_IMPACT = {
  LOW: "low",
  MEDIUM: "medium",
  HIGH: "high",
};

export const RISK_STATUS = {
  OPEN: "open",
  IN_PROGRESS: "in_progress",
  CLOSED: "closed",
};

export const EVIDENCE_TYPE = {
  FILE: "file",
  LINK: "link",
  TEXT: "text",
};

export const KPI_STATUS = {
  ON_TRACK: "on_track",
  AT_RISK: "at_risk",
  OFF_TRACK: "off_track",
};
