import { StudentRecord, calculateRiskAssessment } from '../types/student';

export const SLIDE_IMAGES = {
  slide1: '/src/assets/images/attractive_hero_campus_mentorship_1795675327305.jpg',
  slide2: '/src/assets/images/attractive_library_study_duo_1795675327099.jpg',
  slide3: '/src/assets/images/slide_lecture_hall_wide_1795674793856.jpg',
  slide4: '/src/assets/images/slide_workshop_whiteboard_1795674158710.jpg',
  slide5: '/src/assets/images/slide_engineering_lab_mentor_1795674794859.jpg',
  slide6: '/src/assets/images/attractive_graduation_celebration_1795675327402.jpg',
} as const;

export const SLIDE_THUMB_ALTS: Record<keyof typeof SLIDE_IMAGES, string> = {
  slide1: 'Professor mentoring students on sunlit campus terrace',
  slide2: 'Teacher and student reviewing chart on tablet in library',
  slide3: 'Wide sunlit university lecture hall with data charts',
  slide4: 'Teacher guiding students at sunlit whiteboard',
  slide5: 'Faculty mentor and students in sunlit engineering lab',
  slide6: 'Joyful students walking with professor in blooming campus quad',
};

export interface SlideDefinition {
  index: number;
  id: string;
  navLabel: string;
  chapterTitle: string;
  subtitle: string;
}

export const SLIDES: SlideDefinition[] = [
  {
    index: 0,
    id: 'overview',
    navLabel: 'Overview',
    chapterTitle: '01. Campus Early Warning Overview',
    subtitle: 'Cohort distribution, live risk breakdown, and early-warning visibility',
  },
  {
    index: 1,
    id: 'signals',
    navLabel: 'Signals',
    chapterTitle: '02. Attendance & Engagement Signals',
    subtitle: '12-week signal trends and interactive risk factor weighting simulator',
  },
  {
    index: 2,
    id: 'cohort',
    navLabel: 'Risk Cohort',
    chapterTitle: '03. Live Student Risk Cohort & Triage',
    subtitle: 'Search, filter, benchmark individual students, and log advisor notes',
  },
  {
    index: 3,
    id: 'mentorship',
    navLabel: 'Mentorship',
    chapterTitle: '04. Teacher-Student Intervention Playbook',
    subtitle: 'Weekly flag-to-resolution flow and editable faculty outreach scripts',
  },
  {
    index: 4,
    id: 'outcomes',
    navLabel: 'Outcomes',
    chapterTitle: '05. Departmental Retention & Lab Impact',
    subtitle: 'Multi-term retention lift and department comparison charts',
  },
  {
    index: 5,
    id: 'rollout',
    navLabel: 'Rollout',
    chapterTitle: '06. Faculty Collaboration & Export',
    subtitle: 'Campus rollout readiness, live CSV export, and advisor onboarding',
  },
];

function buildStudent(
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
  notes: StudentRecord['notes']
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

export const INITIAL_STUDENTS: StudentRecord[] = [
  buildStudent(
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
  buildStudent(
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
  buildStudent(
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
  buildStudent(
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
  buildStudent(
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
  buildStudent(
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
  buildStudent(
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
  buildStudent(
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

export const WEEKLY_SIGNAL_SERIES = [
  { week: 'W1', attendance: 94, lmsEngagement: 91, courseworkOnTime: 96 },
  { week: 'W2', attendance: 92, lmsEngagement: 89, courseworkOnTime: 93 },
  { week: 'W3', attendance: 89, lmsEngagement: 85, courseworkOnTime: 88 },
  { week: 'W4', attendance: 85, lmsEngagement: 79, courseworkOnTime: 83 },
  { week: 'W5', attendance: 82, lmsEngagement: 76, courseworkOnTime: 79 },
  { week: 'W6', attendance: 84, lmsEngagement: 80, courseworkOnTime: 82 },
  { week: 'W7', attendance: 86, lmsEngagement: 84, courseworkOnTime: 85 },
  { week: 'W8', attendance: 88, lmsEngagement: 86, courseworkOnTime: 87 },
  { week: 'W9', attendance: 89, lmsEngagement: 88, courseworkOnTime: 89 },
  { week: 'W10', attendance: 91, lmsEngagement: 90, courseworkOnTime: 91 },
];

export const WEEKLY_INTERVENTION_FLOW = [
  { week: 'Wk 2', flagged: 14, resolved: 6 },
  { week: 'Wk 4', flagged: 38, resolved: 22 },
  { week: 'Wk 6', flagged: 52, resolved: 41 },
  { week: 'Wk 8', flagged: 44, resolved: 46 },
  { week: 'Wk 10', flagged: 29, resolved: 39 },
  { week: 'Wk 12', flagged: 18, resolved: 34 },
];

export interface MentorshipStage {
  step: string;
  title: string;
  timeframe: string;
  summary: string;
  teacherAction: string;
  studentExperience: string;
  outreachTemplate: string;
  resolutionRate: string;
}

export const MENTORSHIP_STAGES: MentorshipStage[] = [
  {
    step: '01',
    title: '01. Signal Flagged Early',
    timeframe: 'Week 3–4 of Term',
    summary:
      'Attendance dips, missed coursework, or quiet LMS weeks trigger a gentle early-warning notice before midterms arrive.',
    teacherAction: 'Advisor sees the primary cause in plain language without digging through raw spreadsheets.',
    studentExperience: 'No punitive warnings—just early visibility so faculty can step in empathetically.',
    outreachTemplate:
      'Hi [Student Name], I noticed the last two lab sessions were missed and wanted to check in to see how your week is going. Are you free for a quick 10-minute chat after Thursday’s class?',
    resolutionRate: '94% acknowledged within 24h',
  },
  {
    step: '02',
    title: '02. Warm Faculty Outreach',
    timeframe: 'Within 48 Hours',
    summary:
      'Teachers initiate a supportive 1-on-1 library or office-hours conversation focused on listening first.',
    teacherAction: 'Advisor selects a tailored check-in slot and logs student context directly in the cohort record.',
    studentExperience: 'Students feel seen and supported by a mentor rather than judged by an automated alert.',
    outreachTemplate:
      'Thanks for replying, [Student Name]. Let’s meet at the Library North Alcove tomorrow at 2:30 PM—no pressure, we’ll just map out a lighter catch-up schedule together.',
    resolutionRate: '82% attend first check-in',
  },
  {
    step: '03',
    title: '03. Guided Study Plan',
    timeframe: 'Weeks 5–7',
    summary:
      'Together, teacher and student break overdue work into two manageable weekly milestones with peer lab support.',
    teacherAction: 'Assigns specific tutoring hours, adjusted deadlines, and a single focus subject.',
    studentExperience: 'Clear, realistic weekly goals replace overwhelm with steady forward momentum.',
    outreachTemplate:
      'Here is our 2-week study plan: focus on Lab 4 by Wednesday and join the peer study group on Thursday at 4 PM. I’ve shared the notes link on your portal.',
    resolutionRate: '76% clear pending tasks',
  },
  {
    step: '04',
    title: '04. Progress Review & Recovery',
    timeframe: 'End of Term',
    summary:
      'Bi-weekly follow-ups confirm attendance stabilization and grade recovery, moving students back to On Track status.',
    teacherAction: 'Marks intervention resolved and documents what worked for department best practices.',
    studentExperience: 'Stronger academic confidence and lasting connection with faculty mentors.',
    outreachTemplate:
      'Great progress over the past three weeks, [Student Name]! Your attendance is back above 88% and your latest quiz jumped 18 points. Keep up this steady rhythm.',
    resolutionRate: '88% stay retained next term',
  },
];

export interface DepartmentOutcome {
  department: string;
  studentsMonitored: number;
  retentionBefore: number;
  retentionAfter: number;
  resolvedCases: number;
  avgDetectionLeadWeeks: number;
  gpaLift: string;
}

export const DEPARTMENT_OUTCOMES: DepartmentOutcome[] = [
  {
    department: 'Computer Science',
    studentsMonitored: 380,
    retentionBefore: 81.2,
    retentionAfter: 92.4,
    resolvedCases: 54,
    avgDetectionLeadWeeks: 3.6,
    gpaLift: '+0.34',
  },
  {
    department: 'Mechanical Eng.',
    studentsMonitored: 310,
    retentionBefore: 79.5,
    retentionAfter: 89.8,
    resolvedCases: 46,
    avgDetectionLeadWeeks: 3.1,
    gpaLift: '+0.29',
  },
  {
    department: 'Business Admin',
    studentsMonitored: 295,
    retentionBefore: 84.0,
    retentionAfter: 93.1,
    resolvedCases: 38,
    avgDetectionLeadWeeks: 2.9,
    gpaLift: '+0.26',
  },
  {
    department: 'Life Sciences',
    studentsMonitored: 255,
    retentionBefore: 82.6,
    retentionAfter: 91.2,
    resolvedCases: 33,
    avgDetectionLeadWeeks: 3.4,
    gpaLift: '+0.31',
  },
];

export const TERM_TREND_SERIES = [
  { week: 'Wk 2', baselineRetention: 89, brightPathRetention: 95 },
  { week: 'Wk 4', baselineRetention: 85, brightPathRetention: 94 },
  { week: 'Wk 6', baselineRetention: 82, brightPathRetention: 92 },
  { week: 'Wk 8', baselineRetention: 79, brightPathRetention: 91 },
  { week: 'Wk 10', baselineRetention: 77, brightPathRetention: 91 },
  { week: 'Wk 12', baselineRetention: 76, brightPathRetention: 92 },
];
