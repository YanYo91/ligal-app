export enum LeadStatus {
  NEW = 'חדש',
  IN_PROGRESS = 'בטיפול',
  WAITING_FOR_DOCS = 'ממתין למסמכים',
  LEGAL_REVIEW = 'בבדיקה משפטית',
  MEETING_SET = 'נקבעה פגישה',
  NO_ANSWER = 'לא עונה',
  CONVERTED = 'נסגר בהצלחה',
  LOST = 'לא רלוונטי',
}

export type LeadTag = 
  | 'תיק נפתח'
  | 'לא זמין (נשלחה הודעה בווטסאפ)'
  | 'ממתין לחומר לבחינה'
  | 'לקוח לא מעוניין'
  | 'נקבעה פגישה'
  | 'בחינה קוראל'
  | 'לא רלוונטי';

export const AVAILABLE_TAGS: LeadTag[] = [
  'תיק נפתח',
  'לא זמין (נשלחה הודעה בווטסאפ)',
  'ממתין לחומר לבחינה',
  'לקוח לא מעוניין',
  'נקבעה פגישה',
  'בחינה קוראל',
  'לא רלוונטי'
];

export enum PracticeArea {
  FAMILY = 'דיני משפחה',
  CRIMINAL = 'פלילי',
  TORT = 'נזיקין',
  REAL_ESTATE = 'מקרקעין',
  LABOR = 'דיני עבודה',
  COMMERCIAL = 'מסחרי',
  TRAFFIC = 'תעבורה',
  EXECUTION = 'הוצאה לפועל',
  TAX = 'מיסים',
  IP = 'קניין רוחני',
  GENERAL = 'כללי'
}

export interface LeadFile {
  name: string;
  type: string;
  date: string;
  size: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  secondaryPhone?: string;
  email?: string;
  city: string;
  date: string;
  status: LeadStatus;
  practiceArea: PracticeArea;
  description: string;
  files: LeadFile[]; 
  estimatedValue?: number;
  tags: LeadTag[];
  isArchived: boolean;
  meetingDate?: string; // ISO string for meeting date
}

export interface DashboardStats {
  totalLeads: number;
  newLeads: number;
  conversionRate: number;
  potentialValue: number;
}