import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, RotateCcw } from 'lucide-react';
import { SLIDE_IMAGES } from '../../data/campusData';
import { calculateRiskAssessment } from '../../types/student';
import {
  RiskFactorContributionBars,
  WeeklySignalsAreaChart,
} from '../charts/AnalyticsCharts';
import { SlideFrameImage } from '../SlideFrameImage';

export function Slide02Signals() {
  const [attendanceRate, setAttendanceRate] = useState<number>(72);
  const [missedAssignments, setMissedAssignments] = useState<number>(3);
  const [lmsLoginsPerWeek, setLmsLoginsPerWeek] = useState<number>(4);
  const [midtermScore, setMidtermScore] = useState<number>(66);

  const result = calculateRiskAssessment({
    attendanceRate,
    missedAssignments,
    lmsLoginsPerWeek,
    midtermScore,
  });

  const handlePreset = (preset: 'healthy' | 'watchlist' | 'high') => {
    if (preset === 'healthy') {
      setAttendanceRate(94);
      setMissedAssignments(0);
      setLmsLoginsPerWeek(12);
      setMidtermScore(88);
    } else if (preset === 'watchlist') {
      setAttendanceRate(78);
      setMissedAssignments(2);
      setLmsLoginsPerWeek(5);
      setMidtermScore(71);
    } else {
      setAttendanceRate(61);
      setMissedAssignments(4);
      setLmsLoginsPerWeek(2);
      setMidtermScore(55);
    }
  };

  return (
    <section aria-labelledby="slide-2-heading" className="space-y-6">
      <div className="grid grid-cols-1 items-stretch gap-8 rounded-3xl border border-[#E7E2DA] bg-white p-6 md:p-10 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-5 lg:col-span-5">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#0F6B5D]">
              Slide 02 of 06 <span aria-hidden="true">·</span> Early Signal Model &amp; Trends
            </p>
            <h2
              id="slide-2-heading"
              className="font-display text-balance text-2xl font-bold tracking-tight text-[#1A2220] sm:text-3xl"
            >
              Everyday study rhythms show warning signs weeks before exams
            </h2>
            <p className="text-sm leading-relaxed text-[#52605C]">
              Instead of waiting for final grades, Student Academic Support tracks weekly
              attendance, assignment punctuality, and learning portal logins across the semester.
              Hover over the chart or toggle series to inspect patterns.
            </p>
          </div>

          <SlideFrameImage
            src={SLIDE_IMAGES.slide2}
            alt="Smiling teacher explaining a progress chart on a tablet to a student in a bright library"
            caption="Library mentoring check-ins use live attendance and portal charts to guide supportive conversations."
            aspectClass="aspect-[4/3]"
          />
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-6 lg:col-span-7">
          <WeeklySignalsAreaChart />

          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#E7E2DA] pt-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[#6E7A76]">Midterm Dip Window</p>
              <p className="font-mono-tabular mt-1 text-lg font-semibold text-[#1A2220]">
                Weeks 4–5
              </p>
              <p className="mt-0.5 text-xs text-[#52605C]">
                LMS logins dip 3–5 days before absences rise
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E7A76]">Recovery Inflection</p>
              <p className="font-mono-tabular mt-1 text-lg font-semibold text-[#0F6B5D]">
                Week 6+
              </p>
              <p className="mt-0.5 text-xs text-[#52605C]">
                Advisor outreach lifts attendance back above 88%
              </p>
            </div>
            <div>
              <p className="text-xs text-[#6E7A76]">Signal Weighting</p>
              <p className="font-mono-tabular mt-1 text-lg font-semibold text-[#1A2220]">
                4 Factors
              </p>
              <p className="mt-0.5 text-xs text-[#52605C]">
                Transparent scoring with zero black-box math
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Risk Simulator + Dynamic Factor Contribution Graph */}
      <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFECE6] pb-4">
          <div>
            <h3 className="font-display text-xl font-bold text-[#1A2220]">
              Interactive Early-Warning Risk Simulator
            </h3>
            <p className="text-xs text-[#52605C]">
              Adjust any slider below to see how individual academic signals affect the Risk Index
              and factor breakdown graph
            </p>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-[#F2EFE9] p-1">
            <button
              type="button"
              onClick={() => handlePreset('healthy')}
              className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-[#52605C] transition-colors hover:bg-white hover:text-[#1A2220]"
            >
              On Track Preset
            </button>
            <button
              type="button"
              onClick={() => handlePreset('watchlist')}
              className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-[#52605C] transition-colors hover:bg-white hover:text-[#1A2220]"
            >
              Watchlist Preset
            </button>
            <button
              type="button"
              onClick={() => handlePreset('high')}
              className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium text-[#52605C] transition-colors hover:bg-white hover:text-[#1A2220]"
            >
              High Priority Preset
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6">
            <label className="block space-y-2 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#1A2220]">Class Attendance Rate</span>
                <span className="font-mono-tabular font-semibold text-[#1A2220]">
                  {attendanceRate}%
                </span>
              </div>
              <input
                type="range"
                min={40}
                max={100}
                value={attendanceRate}
                onChange={(e) => setAttendanceRate(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[#0F6B5D]"
              />
              <div className="flex justify-between text-[11px] text-[#6E7A76]">
                <span>40%</span>
                <span>Target: 85%+</span>
                <span>100%</span>
              </div>
            </label>

            <label className="block space-y-2 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#1A2220]">Missed Assignments</span>
                <span className="font-mono-tabular font-semibold text-[#1A2220]">
                  {missedAssignments} tasks
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={8}
                value={missedAssignments}
                onChange={(e) => setMissedAssignments(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[#0F6B5D]"
              />
              <div className="flex justify-between text-[11px] text-[#6E7A76]">
                <span>0 missed</span>
                <span>4 missed</span>
                <span>8 missed</span>
              </div>
            </label>

            <label className="block space-y-2 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#1A2220]">LMS Portal Logins / Week</span>
                <span className="font-mono-tabular font-semibold text-[#1A2220]">
                  {lmsLoginsPerWeek} logins
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                value={lmsLoginsPerWeek}
                onChange={(e) => setLmsLoginsPerWeek(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[#0F6B5D]"
              />
              <div className="flex justify-between text-[11px] text-[#6E7A76]">
                <span>0 / wk</span>
                <span>Healthy: 8+ / wk</span>
                <span>16 / wk</span>
              </div>
            </label>

            <label className="block space-y-2 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-[#1A2220]">Current Midterm Score</span>
                <span className="font-mono-tabular font-semibold text-[#1A2220]">
                  {midtermScore} / 100
                </span>
              </div>
              <input
                type="range"
                min={35}
                max={100}
                value={midtermScore}
                onChange={(e) => setMidtermScore(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[#0F6B5D]"
              />
              <div className="flex justify-between text-[11px] text-[#6E7A76]">
                <span>35%</span>
                <span>Benchmark: 75%</span>
                <span>100%</span>
              </div>
            </label>
          </div>

          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-5 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#6E7A76]">Calculated Risk Index</p>
                <div className="mt-1 flex items-baseline gap-3">
                  <span className="font-mono-tabular text-3xl font-bold text-[#1A2220]">
                    {result.score}
                  </span>
                  <span className="text-xs text-[#6E7A76]">out of 100</span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                {result.tier === 'High Priority' && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C]">
                    <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                    High Priority
                  </span>
                )}
                {result.tier === 'Watchlist' && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B45309]">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    Watchlist
                  </span>
                )}
                {result.tier === 'On Track' && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0F6B5D]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    On Track
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => handlePreset('watchlist')}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#52605C] hover:text-[#1A2220]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Reset
                </button>
              </div>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#ECE7DF]">
              <div
                className={`h-full transition-all duration-200 ${
                  result.tier === 'High Priority'
                    ? 'bg-[#C2410C]'
                    : result.tier === 'Watchlist'
                      ? 'bg-[#D97706]'
                      : 'bg-[#0F6B5D]'
                }`}
                style={{ width: `${result.score}%` }}
              />
            </div>

            <RiskFactorContributionBars
              attendanceRate={attendanceRate}
              missedAssignments={missedAssignments}
              lmsLoginsPerWeek={lmsLoginsPerWeek}
              midtermScore={midtermScore}
            />

            <div className="grid grid-cols-1 gap-3 border-t border-[#E7E2DA] pt-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-[#6E7A76]">Primary Risk Driver</p>
                <p className="mt-0.5 font-medium text-[#1A2220]">{result.primaryDriver}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-[#6E7A76]">Suggested Faculty Action</p>
                <p className="mt-0.5 text-[#52605C]">{result.recommendedAction}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
