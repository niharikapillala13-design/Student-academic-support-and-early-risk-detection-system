import { useState } from 'react';
import { DEPARTMENT_OUTCOMES, SLIDE_IMAGES } from '../../data/campusData';
import {
  DepartmentComparisonBars,
  TermRetentionLineChart,
} from '../charts/AnalyticsCharts';
import { SlideFrameImage } from '../SlideFrameImage';

export function Slide05Outcomes() {
  const [chartView, setChartView] = useState<'retention' | 'departments'>('retention');

  return (
    <section aria-labelledby="slide-5-heading" className="space-y-6">
      <div className="grid grid-cols-1 items-stretch gap-8 rounded-3xl border border-[#E7E2DA] bg-white p-6 md:p-10 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#0F6B5D]">
                Slide 05 of 06 <span aria-hidden="true">·</span> Measured Department Outcomes
              </p>
              <h2
                id="slide-5-heading"
                className="font-display text-balance text-2xl font-bold tracking-tight text-[#1A2220] sm:text-3xl"
              >
                +10.4% average term retention across four departments
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-[#52605C]">
                Both lab-intensive engineering courses and seminar-based business cohorts saw higher
                midterm completion and lower end-of-term drop rates.
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-[#F2EFE9] p-1">
              <button
                type="button"
                onClick={() => setChartView('retention')}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  chartView === 'retention'
                    ? 'bg-white text-[#1A2220] shadow-sm'
                    : 'text-[#52605C] hover:text-[#1A2220]'
                }`}
              >
                12-Week Curve
              </button>
              <button
                type="button"
                onClick={() => setChartView('departments')}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  chartView === 'departments'
                    ? 'bg-white text-[#1A2220] shadow-sm'
                    : 'text-[#52605C] hover:text-[#1A2220]'
                }`}
              >
                By Department
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-5">
            {chartView === 'retention' ? (
              <TermRetentionLineChart />
            ) : (
              <DepartmentComparisonBars />
            )}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-[#E7E2DA]">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E7E2DA] bg-[#FAF8F5] text-xs font-medium text-[#6E7A76]">
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3 text-right">Students</th>
                  <th className="px-4 py-3 text-right">Lead Time</th>
                  <th className="px-4 py-3 text-right">Resolved</th>
                  <th className="px-4 py-3 text-right">GPA Lift</th>
                  <th className="px-4 py-3 text-right">Retention</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {DEPARTMENT_OUTCOMES.map((d) => (
                  <tr key={d.department} className="hover:bg-[#FAF8F5]">
                    <td className="px-4 py-3 font-medium text-[#1A2220]">{d.department}</td>
                    <td className="font-mono-tabular px-4 py-3 text-right text-[#52605C]">
                      {d.studentsMonitored}
                    </td>
                    <td className="font-mono-tabular px-4 py-3 text-right text-[#52605C]">
                      {d.avgDetectionLeadWeeks.toFixed(1)} wks
                    </td>
                    <td className="font-mono-tabular px-4 py-3 text-right text-[#1A2220]">
                      {d.resolvedCases}
                    </td>
                    <td className="font-mono-tabular px-4 py-3 text-right font-medium text-[#B45309]">
                      {d.gpaLift}
                    </td>
                    <td className="font-mono-tabular px-4 py-3 text-right font-semibold text-[#0F6B5D]">
                      {d.retentionAfter.toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 lg:col-span-5">
          <SlideFrameImage
            src={SLIDE_IMAGES.slide5}
            alt="Professor and two students inspecting lab equipment and notes together in a sunlit engineering lab"
            caption="Hands-on lab check-ins cut first-year engineering course withdrawals by 38%."
            aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full"
          />

          <blockquote className="rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-5 text-sm leading-relaxed text-[#52605C]">
            “Lab absences in Week 3 used to go unnoticed until the first practical exam. Now our
            instructors pair students with lab mentors the same week.”
            <footer className="mt-2 text-xs font-semibold text-[#1A2220]">
              Dr. David Chen · First-Year Engineering Advisor
            </footer>
          </blockquote>
        </div>
      </div>
    </section>
  );
}
