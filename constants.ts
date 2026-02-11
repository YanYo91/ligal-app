import { Lead, LeadStatus, PracticeArea } from './types';

export const MOCK_LEADS: Lead[] = [
  {
    id: '1001',
    name: 'ישראל ישראלי',
    phone: '050-1234567',
    secondaryPhone: '03-9876543',
    city: 'תל אביב',
    date: '2023-10-25',
    status: LeadStatus.NEW,
    practiceArea: PracticeArea.FAMILY,
    description: 'פנייה ראשונית לגבי הסכם ממון.',
    files: [],
    estimatedValue: 5000,
    tags: ['תיק נפתח'],
    isArchived: false
  },
  {
    id: '1002',
    name: 'שרה כהן',
    phone: '052-9876543',
    city: 'ראשון לציון',
    date: '2023-10-24',
    status: LeadStatus.MEETING_SET,
    practiceArea: PracticeArea.REAL_ESTATE,
    description: 'רכישת דירה מקבלן.',
    files: [
      { name: 'חוזה_רכישה.pdf', type: 'application/pdf', date: '2023-10-24', size: '2.4 MB' }
    ],
    estimatedValue: 15000,
    tags: ['נקבעה פגישה'],
    isArchived: false,
    meetingDate: '2023-10-28T10:00'
  },
  {
    id: '1003',
    name: 'דוד לוי',
    phone: '054-5555555',
    city: 'ירושלים',
    date: '2023-10-23',
    status: LeadStatus.LOST,
    practiceArea: PracticeArea.TORT,
    description: 'תאונת דרכים קלה.',
    files: [],
    estimatedValue: 0,
    tags: ['לא רלוונטי'],
    isArchived: true
  },
  {
    id: '1004',
    name: 'מיכל אברהם',
    phone: '053-3333333',
    city: 'חיפה',
    date: '2023-10-22',
    status: LeadStatus.CONVERTED,
    practiceArea: PracticeArea.LABOR,
    description: 'שימוע לפני פיטורים.',
    files: [],
    estimatedValue: 7500,
    tags: [],
    isArchived: false
  },
  {
    id: '1005',
    name: 'רוני גל',
    phone: '050-1112222',
    city: 'באר שבע',
    date: '2023-10-26',
    status: LeadStatus.NO_ANSWER,
    practiceArea: PracticeArea.CRIMINAL,
    description: '',
    files: [],
    estimatedValue: 20000,
    tags: ['לא זמין (נשלחה הודעה בווטסאפ)'],
    isArchived: false
  }
];

export const AI_PROMPTS = {
  // Keeping mainly for Chat functionality if needed later
  CHAT_DATA: `You are an AI analyst for a law firm. You have access to the current leads data in JSON format.
  Answer the user's question about the data in Hebrew. Be precise with numbers.
  
  Data: `,
  
  DRAFT_EMAIL: `You are a helpful legal assistant. Write a polite, professional initial response email in Hebrew to a potential client.
  The email should acknowledge their inquiry, express empathy if relevant, and suggest setting up a consultation call.
  Keep it concise.
  
  Client Name: `,

  SCORE_LEAD: `You are a senior legal intake specialist. Analyze the following lead description and practice area to determine the quality and potential of the lead.
  Output your analysis in JSON format with the following keys:
  - score: number (0-100)
  - reasoning: string (Hebrew explanation of the score)
  - estimated_value: string (Hebrew string estimating the case value, e.g. "10,000 - 15,000 ₪")
  - suggested_action: string (Hebrew recommendation, e.g. "Schedule urgent meeting")

  Lead Details: `
};