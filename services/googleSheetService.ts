import { Lead, LeadStatus, PracticeArea } from '../types';

// Updated to the new sheet ID provided by the user
const SHEET_ID = '1xedb1UL5JwsvyqRVNkkg11BHEK-WQI5qCk9yxTrbYaY';
const SHEET_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv`;

// City Translation Map (English -> Hebrew)
const CITY_TRANSLATIONS: Record<string, string> = {
  'tel aviv': 'תל אביב',
  'tel-aviv': 'תל אביב',
  'jerusalem': 'ירושלים',
  'haifa': 'חיפה',
  'rishon lezion': 'ראשון לציון',
  'rishon leziyyon': 'ראשון לציון',
  'petah tikva': 'פתח תקווה',
  'ashdod': 'אשדוד',
  'netanya': 'נתניה',
  'beer sheva': 'באר שבע',
  'beersheba': 'באר שבע',
  'holon': 'חולון',
  'bnei brak': 'בני ברק',
  'ramat gan': 'רמת גן',
  'rehovot': 'רחובות',
  'bat yam': 'בת ים',
  'ashkelon': 'אשקלון',
  'herzliya': 'הרצליה',
  'kfar saba': 'כפר סבא',
  'hadera': 'חדרה',
  'modiin': 'מודיעין',
  'nazareth': 'נצרת',
  'lod': 'לוד',
  'ramla': 'רמלה',
  'raanana': 'רעננה',
  'givatayim': 'גבעתיים',
  'hod hasharon': 'הוד השרון',
  'kiryat ata': 'קריית אתא',
  'nahariya': 'נהריה',
  'eilat': 'אילת'
};

function translateCity(city: string): string {
  if (!city) return '';
  const lower = city.toLowerCase().trim();
  // Check if it's already Hebrew (heuristic: contains Hebrew chars)
  if (/[\u0590-\u05FF]/.test(lower)) return city;
  return CITY_TRANSLATIONS[lower] || city;
}

// Helper to fetch text content using multiple proxies fallback
async function fetchSheetText(targetUrl: string): Promise<string> {
  const errors: any[] = [];
  const urlWithCache = `${targetUrl}&_t=${Date.now()}`;
  const encodedUrl = encodeURIComponent(urlWithCache);

  // Strategy 1: AllOrigins
  try {
    const response = await fetch(`https://api.allorigins.win/get?url=${encodedUrl}`);
    if (response.ok) {
      const data = await response.json();
      if (data.contents) return data.contents;
    }
    throw new Error('AllOrigins returned empty content');
  } catch (e) {
    console.warn('AllOrigins proxy failed', e);
    errors.push(e);
  }

  // Strategy 2: CorsProxy.io
  try {
    const response = await fetch(`https://corsproxy.io/?${encodedUrl}`);
    if (response.ok) {
      return await response.text();
    }
    throw new Error('CorsProxy returned status ' + response.status);
  } catch (e) {
    console.warn('CorsProxy.io failed', e);
    errors.push(e);
  }
  
  // Strategy 3: CodeTabs
  try {
     const response = await fetch(`https://api.codetabs.com/v1/proxy?quest=${encodedUrl}`);
     if (response.ok) {
        return await response.text();
     }
     throw new Error('CodeTabs returned status ' + response.status);
  } catch (e) {
     console.warn('CodeTabs proxy failed', e);
     errors.push(e);
  }

  // Strategy 4: ThingProxy
  try {
    const response = await fetch(`https://thingproxy.freeboard.io/fetch/${encodedUrl}`);
    if (response.ok) {
      return await response.text();
    }
    throw new Error('ThingProxy returned status ' + response.status);
 } catch (e) {
    console.warn('ThingProxy failed', e);
    errors.push(e);
 }

  throw new Error(`All proxies failed to fetch the sheet. Errors: ${errors.map(e => e.message || e).join(', ')}`);
}

// Simple CSV Parser that handles quoted strings containing commas
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let insideQuotes = false;

  const normalizedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < normalizedText.length; i++) {
    const char = normalizedText[i];
    const nextChar = normalizedText[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentCell += '"';
        i++; 
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if (char === '\n' && !insideQuotes) {
      currentRow.push(currentCell.trim());
      if (currentRow.some(cell => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += char;
    }
  }
  
  if (currentCell || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some(cell => cell.length > 0)) {
      rows.push(currentRow);
    }
  }
  
  return rows;
}

export const fetchLeadsFromSheet = async (): Promise<Lead[]> => {
  try {
    const csvContent = await fetchSheetText(SHEET_URL);
    const rows = parseCSV(csvContent);
    
    if (rows.length < 2) return [];

    let headerRowIndex = -1;
    let headers: string[] = [];

    // Find header row based on keywords
    for (let i = 0; i < Math.min(rows.length, 5); i++) {
        const row = rows[i];
        if (row.some(t => t.includes('שם') || t.includes('Name'))) {
            headerRowIndex = i;
            headers = row;
            break;
        }
    }

    if (headerRowIndex === -1) {
        headerRowIndex = 0;
        headers = rows[0];
    }

    // Dynamic column mapping
    const findCol = (terms: string[]) => headers.findIndex(h => terms.some(t => h.includes(t)));
    
    const phoneIndices = headers.map((h, i) => (h.includes('טלפון') || h.includes('Phone')) ? i : -1).filter(i => i !== -1);

    const colMap = {
      name: findCol(['שם', 'לקוח', 'Name']),
      phone1: phoneIndices[0] !== undefined ? phoneIndices[0] : -1,
      phone2: phoneIndices[1] !== undefined ? phoneIndices[1] : -1,
      city: findCol(['עיר', 'City', 'Address']),
      date: findCol(['תאריך', 'Date']),
      status: findCol(['סטטוס', 'מצב', 'Status']),
      comments: findCol(['הערות', 'תוכן', 'Notes', 'Comment']), // Added comments column mapping
    };

    // Processing rows
    const leads: Lead[] = rows.slice(headerRowIndex + 1).map((row, idx): Lead | null => {
      const getVal = (colIdx: number) => {
          if (colIdx === -1) return '';
          return row[colIdx] || '';
      };

      const name = getVal(colMap.name);
      if (!name) return null;

      // Translate City
      const rawCity = getVal(colMap.city);
      const city = translateCity(rawCity);

      // Parse Date 
      let date = getVal(colMap.date);
      if (!date) {
        date = new Date().toISOString().split('T')[0];
      }

      // Default Status 
      let status = LeadStatus.NEW;
      const rawStatus = getVal(colMap.status);
      if (rawStatus) {
         if (rawStatus.includes('טיפול')) status = LeadStatus.IN_PROGRESS;
         else if (rawStatus.includes('ממתין')) status = LeadStatus.WAITING_FOR_DOCS;
         else if (rawStatus.includes('סגר') || rawStatus.includes('הצלחה')) status = LeadStatus.CONVERTED;
         else if (rawStatus.includes('לא') || rawStatus.includes('אבוד')) status = LeadStatus.LOST;
      }

      // Notes
      const comments = getVal(colMap.comments);

      return {
        id: `sheet-${idx}-${Date.now()}`,
        name,
        phone: getVal(colMap.phone1),
        secondaryPhone: getVal(colMap.phone2),
        city: city || 'לא צוין',
        date,
        status,
        practiceArea: PracticeArea.GENERAL, 
        description: comments, // Map comments to description
        files: [],
        tags: [], // Initialize empty tags
        isArchived: false // Default not archived
      };
    }).filter((l): l is Lead => l !== null);

    return leads;
  } catch (error) {
    console.error("Error fetching leads:", error);
    return [];
  }
};