import { useState } from 'react';
import {
  DEPARTMENT_OUTCOMES,
  TERM_TREND_SERIES,
  WEEKLY_INTERVENTION_FLOW,
  WEEKLY_SIGNAL_SERIES,
} from '../../data/campusData';
import { StudentRecord } from '../../types/student';

/* 1. Donut Chart for Live Cohort Risk Distribution */
export function RiskDistributionDonut({ students }: { students: StudentRecord[] }) {
  const [hoveredTier, setHoveredTier] = useState<string | null>(null);

  const high = students.filter((s) => s.riskTier === 'High Priority').length;
  const watch = students.filter((s) => s.riskTier === 'Watchlist').length;
  const ok = students.filter((s) => s.riskTier === 'On Track').length;
  const total = Math.max(1, students.length);

  const segments = [
    { label: 'High Priority', count: high, color: '#C2410C', pct: Math.round((high / total) * 100) },
    { label: 'Watchlist', count: watch, color: '#D97706', pct: Math.round((watch / total) * 100) },
    { label: 'On Track', count: ok, color: '#0F6B5D', pct: Math.round((ok / total) * 100) },
  ];

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let offsetAccumulator = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-36 w-36 shrink-0">
        <svg
          viewBox="0 0 140 140"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label="Student risk tier distribution"
        >
          <circle cx="70" cy="70" r={radius} fill="none" stroke="#EFECE6" strokeWidth="18" />
          {segments.map((seg) => {
            const dash = (seg.count / total) * circumference;
            const dashOffset = -offsetAccumulator;
            offsetAccumulator += dash;
            const isHovered = hoveredTier === seg.label;
            return (
              <circle
                key={seg.label}
                cx="70"
                cy="70"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={isHovered ? 21 : 18}
                strokeDasharray={`${dash} ${circumference}`}
                strokeDashoffset={dashOffset}
                className="cursor-pointer transition-all duration-150"
                onMouseEnter={() => setHoveredTier(seg.label)}
                onMouseLeave={() => setHoveredTier(null)}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-mono-tabular text-xl font-bold text-[#1A2220]">
            {hoveredTier ? segments.find((s) => s.label === hoveredTier)?.count : total}
          </span>
          <span className="text-[11px] font-medium text-[#52605C]">
            {hoveredTier ?? 'Students'}
          </span>
        </div>
      </div>

      <div className="w-full space-y-2.5">
        {segments.map((seg) => (
          <div
            key={seg.label}
            onMouseEnter={() => setHoveredTier(seg.label)}
            onMouseLeave={() => setHoveredTier(null)}
            className="flex cursor-pointer items-center justify-between rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] px-3.5 py-2.5 transition-colors hover:bg-[#F2F6F3]"
          >
            <div className="flex items-center gap-2 text-xs font-semibold text-[#1A2220]">
              <span
                className="h-2.5 w-2.5 rounded-xs"
                style={{ backgroundColor: seg.color }}
                aria-hidden="true"
              />
              {seg.label}
            </div>
            <div className="font-mono-tabular text-xs text-[#52605C]">
              <strong className="text-[#1A2220]">{seg.count}</strong> ({seg.pct}%)
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 2. Multi-line Area Chart for Weekly Attendance vs LMS Engagement vs Coursework */
export function WeeklySignalsAreaChart() {
  const [hoveredIdx, setHoveredIdx] = useState<number>(WEEKLY_SIGNAL_SERIES.length - 1);
  const [showLms, setShowLms] = useState(true);
  const [showCoursework, setShowCoursework] = useState(true);

  const w = 580;
  const h = 210;
  const padX = 40;
  const padY = 22;
  const innerW = w - padX * 2;
  const innerH = h - padY * 2;

  const mapPoints = (vals: number[]) =>
    vals.map((v, idx) => ({
      x: padX + (idx / Math.max(1, vals.length - 1)) * innerW,
      y: padY + ((100 - v) / 35) * innerH,
      val: v,
    }));

  const attPts = mapPoints(WEEKLY_SIGNAL_SERIES.map((d) => d.attendance));
  const lmsPts = mapPoints(WEEKLY_SIGNAL_SERIES.map((d) => d.lmsEngagement));
  const cwPts = mapPoints(WEEKLY_SIGNAL_SERIES.map((d) => d.courseworkOnTime));

  const areaPath = `${attPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')} L ${attPts[attPts.length - 1].x} ${h - padY} L ${attPts[0].x} ${h - padY} Z`;

  const activeDatum = WEEKLY_SIGNAL_SERIES[hoveredIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#1A2220]">
            10-Week Campus Signal Trajectory (Attendance vs. LMS &amp; Coursework)
          </p>
          <p className="font-mono-tabular mt-0.5 text-xs text-[#52605C]">
            {activeDatum.week}: Attendance {activeDatum.attendance}% · LMS Portal{' '}
            {activeDatum.lmsEngagement}% · On-Time Tasks {activeDatum.courseworkOnTime}%
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#0F6B5D]">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#0F6B5D]" />
            Attendance
          </span>
          <button
            type="button"
            onClick={() => setShowLms((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 font-medium transition-opacity ${
              showLms ? 'text-[#2B7A78]' : 'text-slate-400 line-through'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-xs bg-[#3AAFA9]" />
            LMS Activity
          </button>
          <button
            type="button"
            onClick={() => setShowCoursework((v) => !v)}
            className={`inline-flex cursor-pointer items-center gap-1.5 font-medium transition-opacity ${
              showCoursework ? 'text-[#B45309]' : 'text-slate-400 line-through'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-xs bg-[#D97706]" />
            On-Time Tasks
          </button>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full"
        role="img"
        aria-label="10-week attendance, LMS activity, and on-time assignment graph"
      >
        <defs>
          <linearGradient id="attFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F6B5D" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0F6B5D" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {[70, 80, 90, 100].map((tick) => {
          const y = padY + ((100 - tick) / 35) * innerH;
          return (
            <g key={tick}>
              <line x1={padX} y1={y} x2={w - padX} y2={y} stroke="#E7E2DA" strokeDasharray="3 3" />
              <text x={padX - 8} y={y + 3} textAnchor="end" className="fill-[#6E7A76] text-[10px]">
                {tick}%
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill="url(#attFill)" />

        {showCoursework && (
          <polyline
            fill="none"
            stroke="#D97706"
            strokeWidth="2"
            strokeDasharray="4 3"
            points={cwPts.map((p) => `${p.x},${p.y}`).join(' ')}
          />
        )}

        {showLms && (
          <polyline
            fill="none"
            stroke="#3AAFA9"
            strokeWidth="2.2"
            points={lmsPts.map((p) => `${p.x},${p.y}`).join(' ')}
          />
        )}

        <polyline
          fill="none"
          stroke="#0F6B5D"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={attPts.map((p) => `${p.x},${p.y}`).join(' ')}
        />

        <line
          x1={attPts[hoveredIdx].x}
          y1={padY}
          x2={attPts[hoveredIdx].x}
          y2={h - padY}
          stroke="#CFC8BC"
          strokeWidth="1"
          strokeDasharray="2 2"
        />

        {attPts.map((pt, i) => (
          <g
            key={WEEKLY_SIGNAL_SERIES[i].week}
            className="cursor-pointer"
            onMouseEnter={() => setHoveredIdx(i)}
          >
            <rect x={pt.x - 18} y={padY} width="36" height={innerH} fill="transparent" />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoveredIdx === i ? 4.5 : 3}
              fill="#0F6B5D"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            {showLms && (
              <circle
                cx={lmsPts[i].x}
                cy={lmsPts[i].y}
                r={hoveredIdx === i ? 4 : 2.5}
                fill="#3AAFA9"
              />
            )}
            <text
              x={pt.x}
              y={h - 4}
              textAnchor="middle"
              className={`text-[10px] ${
                hoveredIdx === i ? 'fill-[#0F6B5D] font-semibold' : 'fill-[#6E7A76]'
              }`}
            >
              {WEEKLY_SIGNAL_SERIES[i].week}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

/* 3. Dynamic Factor Contribution Bar Graph for Simulator */
export function RiskFactorContributionBars({
  attendanceRate,
  missedAssignments,
  lmsLoginsPerWeek,
  midtermScore,
}: {
  attendanceRate: number;
  missedAssignments: number;
  lmsLoginsPerWeek: number;
  midtermScore: number;
}) {
  const attPen = Math.round(Math.max(0, (92 - attendanceRate) * 1.15));
  const taskPen = Math.round(Math.min(30, missedAssignments * 6.5));
  const lmsPen = Math.round(Math.max(0, (8 - lmsLoginsPerWeek) * 2.4));
  const midPen = Math.round(Math.max(0, (78 - midtermScore) * 0.75));

  const factors = [
    { label: 'Attendance Drop', pts: attPen, max: 45, color: 'bg-[#0F6B5D]' },
    { label: 'Missed Assignments', pts: taskPen, max: 30, color: 'bg-[#C2410C]' },
    { label: 'LMS Portal Gap', pts: lmsPen, max: 20, color: 'bg-[#D97706]' },
    { label: 'Midterm Gap', pts: midPen, max: 35, color: 'bg-[#2B7A78]' },
  ];

  return (
    <div className="space-y-2.5">
      <p className="text-xs font-semibold text-[#1A2220]">
        Live Score Contribution by Signal (Risk Points Added)
      </p>
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {factors.map((f) => {
          const widthPct = Math.min(100, Math.round((f.pts / f.max) * 100));
          return (
            <div key={f.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#52605C]">{f.label}</span>
                <span className="font-mono-tabular font-semibold text-[#1A2220]">
                  +{f.pts} pts
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-[#ECE7DF]">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${f.color}`}
                  style={{ width: `${widthPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 4. Grouped Bar Graph: Weekly Flagged Cases vs Resolved Cases */
export function InterventionResolutionBarChart() {
  const maxVal = 60;
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-[#1A2220]">
          Weekly Early Flags vs. Resolved Mentoring Cases
        </p>
        <div className="flex items-center gap-4 text-xs text-[#52605C]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#D97706]" />
            New Flags
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#0F6B5D]" />
            Resolved Cases
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 items-end gap-3 rounded-xl border border-[#E7E2DA] bg-[#FAF8F5] px-4 pb-3 pt-6">
        {WEEKLY_INTERVENTION_FLOW.map((item) => {
          const flagH = Math.round((item.flagged / maxVal) * 110);
          const resH = Math.round((item.resolved / maxVal) * 110);
          return (
            <div key={item.week} className="flex flex-col items-center gap-2">
              <div className="flex items-end gap-1.5" style={{ height: '118px' }}>
                <div className="flex flex-col items-center gap-1">
                  <span className="font-mono-tabular text-[10px] text-[#52605C]">
                    {item.flagged}
                  </span>
                  <div
                    className="w-4 rounded-t-sm bg-[#D97706] transition-all duration-300"
                    style={{ height: `${flagH}px` }}
                    title={`${item.week}: ${item.flagged} flagged`}
                  />
                </div>
                <div className="flex flex-col items-center gap-1">
                  <span className="font-mono-tabular text-[10px] text-[#52605C]">
                    {item.resolved}
                  </span>
                  <div
                    className="w-4 rounded-t-sm bg-[#0F6B5D] transition-all duration-300"
                    style={{ height: `${resH}px` }}
                    title={`${item.week}: ${item.resolved} resolved`}
                  />
                </div>
              </div>
              <span className="font-mono-tabular text-[11px] font-medium text-[#52605C]">
                {item.week}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* 5. Outcomes Retention Curve + Department Grouped Bars */
export function TermRetentionLineChart() {
  const [hoveredIdx, setHoveredIdx] = useState<number>(TERM_TREND_SERIES.length - 1);
  const chartWidth = 540;
  const chartHeight = 205;
  const padX = 42;
  const padY = 24;
  const innerW = chartWidth - padX * 2;
  const innerH = chartHeight - padY * 2;

  const toCoords = (vals: number[]) =>
    vals.map((v, i) => ({
      x: padX + (i / Math.max(1, vals.length - 1)) * innerW,
      y: padY + ((100 - v) / 30) * innerH,
      val: v,
    }));

  const brightCoords = toCoords(TERM_TREND_SERIES.map((d) => d.brightPathRetention));
  const baseCoords = toCoords(TERM_TREND_SERIES.map((d) => d.baselineRetention));
  const active = TERM_TREND_SERIES[hoveredIdx];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono-tabular text-xs text-[#52605C]">
          {active.week}: <strong className="text-[#0F6B5D]">{active.brightPathRetention}%</strong>{' '}
          with early support vs{' '}
          <strong className="text-[#52605C]">{active.baselineRetention}%</strong> baseline (+
          {active.brightPathRetention - active.baselineRetention}% lift)
        </p>
        <div className="flex items-center gap-4 text-xs text-[#52605C]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#0F6B5D]" />
            With Early Detection
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-xs bg-[#A8A29E]" />
            Prior Year Baseline
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        className="w-full"
        role="img"
        aria-label="12-week student retention comparison chart"
      >
        {[70, 80, 90, 100].map((tick) => {
          const y = padY + ((100 - tick) / 30) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={chartWidth - padX}
                y2={y}
                stroke="#E7E2DA"
                strokeDasharray="3 3"
              />
              <text x={padX - 8} y={y + 4} textAnchor="end" className="fill-[#6E7A76] text-[10px]">
                {tick}%
              </text>
            </g>
          );
        })}

        <polyline
          fill="none"
          stroke="#A8A29E"
          strokeWidth="2.2"
          strokeDasharray="5 4"
          points={baseCoords.map((p) => `${p.x},${p.y}`).join(' ')}
        />
        <polyline
          fill="none"
          stroke="#0F6B5D"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={brightCoords.map((p) => `${p.x},${p.y}`).join(' ')}
        />

        {brightCoords.map((pt, i) => (
          <g
            key={TERM_TREND_SERIES[i].week}
            className="cursor-pointer"
            onMouseEnter={() => setHoveredIdx(i)}
          >
            <rect x={pt.x - 24} y={padY} width="48" height={innerH} fill="transparent" />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoveredIdx === i ? 5 : 3.5}
              fill="#0F6B5D"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
            <circle cx={baseCoords[i].x} cy={baseCoords[i].y} r="3" fill="#A8A29E" />
            <text
              x={pt.x}
              y={chartHeight - 4}
              textAnchor="middle"
              className={`text-[10px] ${
                hoveredIdx === i ? 'fill-[#0F6B5D] font-semibold' : 'fill-[#6E7A76]'
              }`}
            >
              {TERM_TREND_SERIES[i].week}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

export function DepartmentComparisonBars() {
  return (
    <div className="space-y-3.5">
      <p className="text-xs font-semibold text-[#1A2220]">
        Before vs. After Retention Rate Across Departments
      </p>
      {DEPARTMENT_OUTCOMES.map((dept) => (
        <div key={dept.department} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#1A2220]">{dept.department}</span>
            <span className="font-mono-tabular text-[#52605C]">
              {dept.retentionBefore}% →{' '}
              <strong className="text-[#0F6B5D]">{dept.retentionAfter}%</strong>{' '}
              <span className="text-[#87928E]">({dept.gpaLift} GPA)</span>
            </span>
          </div>
          <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#ECE7DF]">
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-[#B8B2A8]"
              style={{ width: `${dept.retentionBefore}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-[#0F6B5D]"
              style={{ width: `${dept.retentionAfter}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
