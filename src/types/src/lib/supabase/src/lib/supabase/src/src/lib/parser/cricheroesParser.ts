import { RequirementType } from '@/types/opportunity';

export interface ParsedOpportunity {
  title: string;
  organizer_name: string;
  tournament_name: string;
  requirement_type: RequirementType;
  match_date: string;
  start_time: string;
  duration: string;
  ground_name: string;
  city: string;
  state: string;
  payment_amount: number;
  umpires_required: number;
  match_format: string;
  contact_number: string;
  instructions: string;
  source_url: string;
}

const MAHARASHTRA_CITIES = [
  'Pune',
  'Pimpri-Chinchwad',
  'Mumbai',
  'Navi Mumbai',
  'Thane',
  'Nashik',
  'Nagpur',
  'Chhatrapati Sambhajinagar',
  'Aurangabad',
  'Kolhapur',
  'Solapur',
  'Sangli',
  'Satara',
  'Ahmednagar',
  'Ahilyanagar',
  'Jalgaon',
  'Amravati',
  'Nanded',
  'Latur',
  'Akola',
  'Panvel',
  'Kalyan',
  'Dombivli',
  'Vasai',
  'Virar',
  'Baramati',
  'Lonavala',
];

export function parseCricHeroesMessage(rawText: string): ParsedOpportunity {
  const text = rawText.trim();
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. Source URL (CricHeroes link)
  const urlMatch = text.match(/https?:\/\/[^\s]+/i);
  const source_url = urlMatch ? urlMatch[0] : '';

  // 2. Organizer Name ("Looking for an umpire for..." or "Posted by...")
  let organizer_name = '';
  const lookingForMatch = text.match(
    /^([A-Za-z0-9 ._-]+?)\s+is\s+looking\s+for/i
  );
  if (lookingForMatch) {
    organizer_name = lookingForMatch[1].trim();
  } else {
    const orgLabelMatch = text.match(
      /(?:organizer|contact|posted by|name)\s*[:\-]\s*([^\n]+)/i
    );
    if (orgLabelMatch) organizer_name = orgLabelMatch[1].trim();
  }

  // 3. Requirement Type
  let requirement_type: RequirementType = 'Umpire';
  if (/scorer/i.test(text)) requirement_type = 'Scorer';
  else if (/commentator/i.test(text)) requirement_type = 'Commentator';
  else if (/referee/i.test(text)) requirement_type = 'Match Referee';

  // 4. Number of Umpires Required
  let umpires_required = 1;
  const countMatch = text.match(
    /(\d+)\s*(?:umpires?|scorers?|officials?)/i
  );
  if (countMatch) {
    umpires_required = Math.max(1, parseInt(countMatch[1], 10));
  }

  // 5. Tournament / Match Title
  let tournament_name = '';
  const tourneyMatch = text.match(
    /(?:tournament|series|cup|trophy|league)\s*[:\-]?\s*([^\n]+)/i
  );
  if (tourneyMatch) {
    tournament_name = tourneyMatch[1].trim();
  } else if (lines.length > 0 && !lines[0].startsWith('http')) {
    tournament_name = lines[0].replace(/is looking for.*/i, '').trim();
  }

  // 6. Match Date (supports YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, or "12 Dec 2026")
  let match_date = new Date().toISOString().split('T')[0];
  const isoDate = text.match(/(\d{4}-\d{2}-\d{2})/);
  const dmyDate = text.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
  const wordDate = text.match(
    /(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[\s,]*(\d{4})?/i
  );

  if (isoDate) {
    match_date = isoDate[1];
  } else if (dmyDate) {
    const day = dmyDate[1].padStart(2, '0');
    const month = dmyDate[2].padStart(2, '0');
    const year =
      dmyDate[3].length === 2 ? `20${dmyDate[3]}` : dmyDate[3];
    match_date = `${year}-${month}-${day}`;
  } else if (wordDate) {
    const months: Record<string, string> = {
      jan: '01',
      feb: '02',
      mar: '03',
      apr: '04',
      may: '05',
      jun: '06',
      jul: '07',
      aug: '08',
      sep: '09',
      oct: '10',
      nov: '11',
      dec: '12',
    };
    const day = wordDate[1].padStart(2, '0');
    const month = months[wordDate[2].slice(0, 3).toLowerCase()] || '01';
    const year = wordDate[3] || String(new Date().getFullYear());
    match_date = `${year}-${month}-${day}`;
  }

  // 7. Start Time
  let start_time = '';
  const timeMatch = text.match(/(\d{1,2}[:.]\d{2}\s*(?:AM|PM|am|pm)?)/);
  if (timeMatch) start_time = timeMatch[1].toUpperCase();

  // 8. Match Format & Duration
  let match_format = 'T20 (20 Overs)';
  const oversMatch = text.match(/(\d+)\s*overs?/i);
  if (oversMatch) {
    match_format = `${oversMatch[1]} Overs`;
  } else if (/test|multi[\s-]?day|2[\s-]?day|3[\s-]?day/i.test(text)) {
    match_format = 'Multi-Day';
  } else if (/one[\s-]?day|50[\s-]?over/i.test(text)) {
    match_format = '50 Overs';
  } else if (/box\s*cricket|turf/i.test(text)) {
    match_format = 'Box / Turf Cricket';
  }

  let duration = 'Full Day (2 Matches)';
  const matchesCount = text.match(/(\d+)\s*match(?:es)?/i);
  if (matchesCount) {
    duration = `${matchesCount[1]} Match${Number(matchesCount[1]) > 1 ? 'es' : ''}`;
  } else if (/half\s*day|morning|evening|night/i.test(text)) {
    const shift = text.match(/(half\s*day|morning|evening|night)/i);
    duration = shift ? shift[1] : 'Single Session';
  }

  // 9. City (Maharashtra detector)
  let city = 'Pune';
  for (const c of MAHARASHTRA_CITIES) {
    const regex = new RegExp(`\\b${c}\\b`, 'i');
    if (regex.test(text)) {
      city = c === 'Aurangabad' ? 'Chhatrapati Sambhajinagar' : c;
      break;
    }
  }

  // 10. Ground Name
  let ground_name = '';
  const groundMatch = text.match(
    /(?:ground|venue|stadium|arena|turf)\s*[:\-]?\s*([^\n,]+)/i
  );
  if (groundMatch) {
    ground_name = groundMatch[1].trim();
  } else {
    const atGroundMatch = text.match(
      /\bat\s+([A-Za-z0-9\s.'-]+(?:Ground|Stadium|Arena|Turf|Academy|Complex))/i
    );
    if (atGroundMatch) ground_name = atGroundMatch[1].trim();
  }

  // 11. Payment Amount (₹ / Rs / INR)
  let payment_amount = 0;
  const feeMatch = text.match(
    /(?:₹|rs\.?|inr|fee|fees|payment|pay)\s*[:\-]?\s*(\d{3,6})/i
  );
  if (feeMatch) {
    payment_amount = parseInt(feeMatch[1], 10);
  }

  // 12. Indian Mobile Number (+91 / 10-digit starting with 6-9)
  let contact_number = '';
  const phoneMatch = text.match(/(?:\+91[\s-]?)?([6-9]\d{9})/);
  if (phoneMatch) {
    contact_number = phoneMatch[1];
  }

  // 13. Clean Title
  const title = tournament_name
    ? `${requirement_type} Required — ${tournament_name}`
    : `${requirement_type} Required in ${city}`;

  return {
    title,
    organizer_name: organizer_name || 'Tournament Organizer',
    tournament_name,
    requirement_type,
    match_date,
    start_time,
    duration,
    ground_name,
    city,
    state: 'Maharashtra',
    payment_amount,
    umpires_required,
    match_format,
    contact_number,
    instructions: '',
    source_url,
  };
}
