import fs from 'fs';
import path from 'path';

export type RiskTier = 'High Priority' | 'Watchlist' | 'On Track';

export interface CheckInNote {
  id: string;
  date: string;
  advisor: string;
  note: string;
  actionTaken: string;
}

export interface StudentRecord {
  id: string;
  name: string;
  department: string;
  year: string;
  advisor: string;
  attendanceRate: number;
  missedAssignments: number;
  lmsLoginsPerWeek: number;
  midtermScore: number;
  gpa: number;
  weeklyAttendance: number[];
  riskScore: number;
  riskTier: RiskTier;
  primarySignal: string;
  lastCheckIn: string;
  notes: CheckInNote[];
}

export interface WalkthroughRequest {
  id: string;
  facultyName: string;
  email: string;
  department: string;
  createdAt: string;
}

export interface RiskInput {
  attendanceRate: number;
  missedAssignments: number;
  lmsLoginsPerWeek: number;
  midtermScore: number;
}

export interface RiskResult {
  score: number;
  tier: RiskTier;
  primaryDriver: string;
  recommendedAction: string;
}

export function calculateRiskAssessment(input: RiskInput): RiskResult {
  const attendancePenalty = Math.max(0, (92 - input.attendanceRate) * 1.15);
  const assignmentPenalty = Math.min(30, input.missedAssignments * 6.5);
  const lmsPenalty = Math.max(0, (8 - input.lmsLoginsPerWeek) * 2.4);
  const midtermPenalty = Math.max(0, (78 - input.midtermScore) * 0.75);

  const rawScore = Math.round(
    Math.min(98, Math.max(4, attendancePenalty + assignmentPenalty + lmsPenalty + midtermPenalty))
  );

  let tier: RiskTier = 'On Track';
  if (rawScore >= 62) {
    tier = 'High Priority';
  } else if (rawScore >= 34) {
    tier = 'Watchlist';
  }

  const drivers = [
    { label: 'Attendance drop below threshold', weight: attendancePenalty },
    { label: 'Pending or missed coursework', weight: assignmentPenalty },
    { label: 'Low weekly LMS portal engagement', weight: lmsPenalty },
    { label: 'Midterm exam performance gap', weight: midtermPenalty },
  ].sort((a, b) => b.weight - a.weight);

  const primaryDriver =
    drivers[0].weight > 6 ? drivers[0].label : 'Consistent class & coursework rhythm';

  let recommendedAction = 'Continue standard bi-weekly advisor check-ins and peer study prompts.';
  if (tier === 'High Priority') {
    recommendedAction =
      'Schedule a 15-minute 1-on-1 faculty mentoring session within 48 hours and build a 2-week recovery plan.';
  } else if (tier === 'Watchlist') {
    recommendedAction =
      'Send a supportive advisor check-in message and offer lab tutoring or assignment milestone reminders.';
  }

  return {
    score: rawScore,
    tier,
    primaryDriver,
    recommendedAction,
  };
}

function buildSeedStudent(
  id: string,
  name: string,
  department: string,
  year: string,
  advisor: string,
  attendanceRate: number,
  missedAssignments: number,
  lmsLoginsPerWeek: number,
  midtermScore: number,
  gpa: number,
  weeklyAttendance: number[],
  lastCheckIn: string,
  notes: CheckInNote[]
): StudentRecord {
  const assessment = calculateRiskAssessment({
    attendanceRate,
    missedAssignments,
    lmsLoginsPerWeek,
    midtermScore,
  });

  return {
    id,
    name,
    department,
    year,
    advisor,
    attendanceRate,
    missedAssignments,
    lmsLoginsPerWeek,
    midtermScore,
    gpa,
    weeklyAttendance,
    riskScore: assessment.score,
    riskTier: assessment.tier,
    primarySignal: assessment.primaryDriver,
    lastCheckIn,
    notes,
  };
}

const SEED_STUDENTS: StudentRecord[] = [
  buildSeedStudent(
    'STU-2041',
    'Ananya Reddy',
    'Computer Science',
    'Year 2',
    'Prof. Kavitha Rao',
    64,
    4,
    3,
    58,
    2.45,
    [88, 84, 76, 70, 62, 58],
    '2 days ago',
    [
      {
        id: 'n-1',
        date: 'Nov 22, 2026',
        advisor: 'Prof. Kavitha Rao',
        note: 'Missed two morning Data Structures labs after commuting changes.',
        actionTaken: 'Sent warm check-in email & offered afternoon lab section switch.',
      },
    ]
  ),
  buildSeedStudent(
    'STU-2088',
    'Marcus Vance',
    'Mechanical Eng.',
    'Year 1',
    'Dr. David Chen',
    59,
    5,
    2,
    54,
    2.21,
    [82, 78, 71, 64, 58, 52],
    'Yesterday',
    [
      {
        id: 'n-2',
        date: 'Nov 24, 2026',
        advisor: 'Dr. David Chen',
        note: 'Struggling with Thermodynamics problem sets; requested peer tutoring.',
        actionTaken: 'Paired with senior workshop mentor for Tuesday evening study hours.',
      },
    ]
  ),
  buildSeedStudent(
    'STU-2104',
    'Priya Sharma',
    'Business Admin',
    'Year 3',
    'Prof. Elena Rostova',
    79,
    2,
    6,
    71,
    2.94,
    [90, 88, 84, 80, 78, 77],
    '4 days ago',
    [
      {
        id: 'n-3',
        date: 'Nov 20, 2026',
        advisor: 'Prof. Elena Rostova',
        note: 'Balancing part-time internship; submitted finance case 2 days late.',
        actionTaken: 'Agreed on staggered Friday milestone checkpoints.',
      },
    ]
  ),
  buildSeedStudent(
    'STU-2119',
    'Daniel Kim',
    'Computer Science',
    'Year 1',
    'Prof. Kavitha Rao',
    94,
    0,
    13,
    89,
    3.78,
    [95, 94, 96, 92, 95, 94],
    '1 week ago',
    []
  ),
  buildSeedStudent(
    'STU-2156',
    'Sofia Morales',
    'Life Sciences',
    'Year 2',
    'Dr. Samuel Okafor',
    76,
    2,
    5,
    68,
    2.82,
    [91, 86, 82, 79, 75, 74],
    '3 days ago',
    [
      {
        id: 'n-4',
        date: 'Nov 21, 2026',
        advisor: 'Dr. Samuel Okafor',
        note: 'Organic Chemistry lab score dipped slightly in Week 8.',
        actionTaken: 'Scheduled 20-min office hours review of reaction mechanisms.',
      },
    ]
  ),
  buildSeedStudent(
    'STU-2172',
    'Karthik Nair',
    'Mechanical Eng.',
    'Year 2',
    'Dr. David Chen',
    92,
    0,
    11,
    86,
    3.64,
    [90, 92, 91, 93, 92, 94],
    '2 weeks ago',
    []
  ),
  buildSeedStudent(
    'STU-2195',
    'Hannah Alverez',
    'Business Admin',
    'Year 1',
    'Prof. Elena Rostova',
    67,
    3,
    4,
    63,
    2.58,
    [86, 80, 74, 70, 66, 65],
    '5 days ago',
    [
      {
        id: 'n-5',
        date: 'Nov 19, 2026',
        advisor: 'Prof. Elena Rostova',
        note: 'Low portal logins during midterm week.',
        actionTaken: 'Booked advisor coffee chat at Learning Commons.',
      },
    ]
  ),
  buildSeedStudent(
    'STU-2210',
    'Nikhil Verma',
    'Life Sciences',
    'Year 3',
    'Dr. Samuel Okafor',
    96,
    0,
    14,
    92,
    3.89,
    [96, 95, 97, 96, 96, 97],
    '10 days ago',
    []
  ),
];

interface PersistedData {
  students: StudentRecord[];
  walkthroughs: WalkthroughRequest[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'campus-store.json');

if (!STORE_FILE.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Invalid store file path resolution');
}

function readStore(): PersistedData {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedData>;
      if (Array.isArray(parsed.students)) {
        return {
          students: parsed.students,
          walkthroughs: Array.isArray(parsed.walkthroughs) ? parsed.walkthroughs : [],
        };
      }
    }
  } catch {
    // Fall back to clean seed store if file is unreadable
  }
  return {
    students: SEED_STUDENTS.map((s) => ({ ...s, notes: [...s.notes] })),
    walkthroughs: [],
  };
}

function writeStore(data: PersistedData): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), 'utf-8');
}

export function getAllStudents(): StudentRecord[] {
  return readStore().students;
}

export function addStudentRecord(input: {
  name: string;
  department: string;
  year: string;
  advisor: string;
  attendanceRate: number;
  missedAssignments: number;
  lmsLoginsPerWeek: number;
  midtermScore: number;
}): StudentRecord {
  const data = readStore();
  const assessment = calculateRiskAssessment({
    attendanceRate: input.attendanceRate,
    missedAssignments: input.missedAssignments,
    lmsLoginsPerWeek: input.lmsLoginsPerWeek,
    midtermScore: input.midtermScore,
  });

  const id = `STU-${Math.floor(2300 + Math.random() * 690)}`;
  const record: StudentRecord = {
    id,
    name: input.name,
    department: input.department,
    year: input.year,
    advisor: input.advisor,
    attendanceRate: input.attendanceRate,
    missedAssignments: input.missedAssignments,
    lmsLoginsPerWeek: input.lmsLoginsPerWeek,
    midtermScore: input.midtermScore,
    gpa: Number(Math.max(1.8, Math.min(4.0, input.midtermScore / 24)).toFixed(2)),
    weeklyAttendance: [
      Math.min(100, input.attendanceRate + 10),
      Math.min(100, input.attendanceRate + 7),
      Math.min(100, input.attendanceRate + 4),
      Math.min(100, input.attendanceRate + 2),
      input.attendanceRate,
      input.attendanceRate,
    ],
    riskScore: assessment.score,
    riskTier: assessment.tier,
    primarySignal: assessment.primaryDriver,
    lastCheckIn: 'Just assessed',
    notes: [],
  };

  data.students = [record, ...data.students];
  writeStore(data);
  return record;
}

export function addCheckInNote(
  studentId: string,
  payload: { advisor?: string; note: string; actionTaken: string }
): StudentRecord | null {
  const data = readStore();
  const index = data.students.findIndex((s) => s.id === studentId);
  if (index === -1) return null;

  const existing = data.students[index];
  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  const updated: StudentRecord = {
    ...existing,
    lastCheckIn: 'Today',
    notes: [
      {
        id: `note-${Date.now()}`,
        date: todayLabel,
        advisor: payload.advisor?.trim() || existing.advisor,
        note: payload.note,
        actionTaken: payload.actionTaken || 'Follow-up scheduled with student',
      },
      ...existing.notes,
    ],
  };

  data.students[index] = updated;
  writeStore(data);
  return updated;
}

export function saveWalkthroughRequest(input: {
  facultyName: string;
  email: string;
  department: string;
}): WalkthroughRequest {
  const data = readStore();
  const entry: WalkthroughRequest = {
    id: `REQ-${Date.now()}`,
    facultyName: input.facultyName,
    email: input.email,
    department: input.department,
    createdAt: new Date().toISOString(),
  };
  data.walkthroughs = [entry, ...data.walkthroughs];
  writeStore(data);
  return entry;
}

export function escapeCsvCell(value: string | number): string {
  const str = String(value);
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildStudentsCsv(students: StudentRecord[]): string {
  const header = [
    'Student ID',
    'Name',
    'Department',
    'Year',
    'Advisor',
    'Attendance %',
    'Missed Assignments',
    'Midterm %',
    'GPA',
    'Risk Score',
    'Risk Tier',
    'Primary Signal',
  ];
  const rows = students.map((s) =>
    [
      escapeCsvCell(s.id),
      escapeCsvCell(s.name),
      escapeCsvCell(s.department),
      escapeCsvCell(s.year),
      escapeCsvCell(s.advisor),
      s.attendanceRate,
      s.missedAssignments,
      s.midtermScore,
      s.gpa.toFixed(2),
      s.riskScore,
      escapeCsvCell(s.riskTier),
      escapeCsvCell(s.primarySignal),
    ].join(',')
  );
  return [header.join(','), ...rows].join('\n');
}
