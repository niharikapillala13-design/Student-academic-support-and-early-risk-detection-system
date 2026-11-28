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
  attendanceRate: number; // 0-100
  missedAssignments: number; // 0-10
  lmsLoginsPerWeek: number; // 0-20
  midtermScore: number; // 0-100
  gpa: number; // 0.0-4.0
  weeklyAttendance: number[]; // 6-week trend
  riskScore: number; // 0-100 (higher = higher risk)
  riskTier: RiskTier;
  primarySignal: string;
  lastCheckIn: string;
  notes: CheckInNote[];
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
