import { AlertTriangle, ArrowRight, Clock } from 'lucide-react';
import { SLIDE_IMAGES } from '../../data/campusData';
import { StudentRecord } from '../../types/student';
import { RiskDistributionDonut } from '../charts/AnalyticsCharts';
import { SlideFrameImage } from '../SlideFrameImage';

interface Slide01OverviewProps {
  students: StudentRecord[];
  onNextSlide: () => void;
  onJumpToCohort: () => void;
}

export function Slide01Overview({
  students,
  onNextSlide,
  onJumpToCohort,
}: Slide01OverviewProps) {
  const highPriorityStudents = students.filter((s) => s.riskTier === 'High Priority');
  const watchlistStudents = students.filter((s) => s.riskTier === 'Watchlist');
  const avgAttendance = Math.round(
    students.reduce((sum, s) => sum + s.attendanceRate, 0) / Math.max(1, students.length)
  );

  return (
    <section aria-labelledby="slide-1-heading" className="space-y-8">
      {/* Editorial Warm Hero Split */}
      <div className="grid grid-cols-1 items-stretch gap-10 rounded-3xl border border-[#E7E2DA] bg-gradient-to-br from-white via-[#FCFBF9] to-[#F2F6F3] p-8 md:p-12 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-8 lg:col-span-6">
          <div className="space-y-5">
            <p className="text-xs font-semibold tracking-wide text-[#0F6B5D]">
              Slide 01 of 06 <span aria-hidden="true">·</span> Campus Academic Mentorship
            </p>
            <h1
              id="slide-1-heading"
              className="font-display text-balance text-3xl font-bold tracking-tight text-[#1A2220] sm:text-4xl lg:text-[3rem] lg:leading-[1.1]"
            >
              Student Academic Support &amp; Early Risk Detection
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#52605C]">
              A warm, daylight workspace that turns attendance patterns, coursework pacing, and
              portal engagement into clear faculty mentoring priorities—so every student receives
              timely encouragement before midterm grades slip.
            </p>
          </div>

          <div className="space-y-7">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onNextSlide}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#0F6B5D] px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B5348] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B5D]"
              >
                Explore Slide 02: Early Signals
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onJumpToCohort}
                className="cursor-pointer whitespace-nowrap shrink-0 rounded-xl border border-[#D8D1C7] bg-white px-6 py-3.5 text-sm font-semibold text-[#1A2220] transition-colors hover:bg-[#F5F2EC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B5D]"
              >
                Open Student Cohort ({students.length})
              </button>
            </div>

            {/* Clean Editorial Proof Strip (unboxed, airy dividers) */}
            <div className="grid grid-cols-3 gap-6 border-t border-[#E7E2DA] pt-6">
              <div>
                <p className="font-mono-tabular text-2xl font-bold text-[#1A2220]">1,240</p>
                <p className="mt-0.5 text-xs text-[#52605C]">Students supported</p>
              </div>
              <div>
                <p className="font-mono-tabular text-2xl font-bold text-[#0F6B5D]">3.2 wks</p>
                <p className="mt-0.5 text-xs text-[#52605C]">Earlier outreach lead</p>
              </div>
              <div>
                <p className="font-mono-tabular text-2xl font-bold text-[#1A2220]">
                  {avgAttendance}%
                </p>
                <p className="mt-0.5 text-xs text-[#52605C]">Cohort attendance</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <SlideFrameImage
            src={SLIDE_IMAGES.slide1}
            alt="Professor mentoring three smiling students on a sunlit campus terrace overlooking green lawns"
            caption="Morning terrace mentoring: faculty advisors review weekly study goals directly with student cohorts."
            aspectClass="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[440px]"
          />
        </div>
      </div>

      {/* Airy Lower Editorial Band: Live Risk Ring + Priority Mentoring Queue */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#E7E2DA] bg-white p-7 lg:col-span-5">
          <div className="mb-5 border-b border-[#EFECE6] pb-3.5">
            <h2 className="font-display text-xl font-bold text-[#1A2220]">
              Cohort Support Overview
            </h2>
            <p className="mt-0.5 text-xs text-[#52605C]">
              Live balance across mentoring priority tiers
            </p>
          </div>
          <RiskDistributionDonut students={students} />
        </div>

        <div className="rounded-2xl border border-[#E7E2DA] bg-white p-7 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#EFECE6] pb-3.5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1A2220]">
                Students Scheduled for Check-In
              </h2>
              <p className="mt-0.5 text-xs text-[#52605C]">
                {highPriorityStudents.length} high-priority · {watchlistStudents.length} watchlist
                advising conversations this week
              </p>
            </div>
            <button
              type="button"
              onClick={onJumpToCohort}
              className="cursor-pointer whitespace-nowrap text-xs font-semibold text-[#0F6B5D] hover:underline"
            >
              Inspect full cohort →
            </button>
          </div>

          <div className="divide-y divide-[#EFECE6]">
            {[...highPriorityStudents, ...watchlistStudents].slice(0, 4).map((student) => (
              <div
                key={student.id}
                className="flex flex-wrap items-center justify-between gap-4 py-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-[#1A2220]">
                    {student.name}{' '}
                    <span className="font-mono-tabular text-xs font-normal text-[#6E7A76]">
                      · {student.department} · {student.year}
                    </span>
                  </p>
                  <p className="mt-0.5 text-xs text-[#52605C]">{student.primarySignal}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono-tabular text-xs font-medium text-[#52605C]">
                    Index {student.riskScore}/100
                  </span>
                  {student.riskTier === 'High Priority' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C2410C]">
                      <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                      High Priority
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B45309]">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      Watchlist
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
