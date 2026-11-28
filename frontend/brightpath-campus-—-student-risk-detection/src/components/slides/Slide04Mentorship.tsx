import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { MENTORSHIP_STAGES, SLIDE_IMAGES } from '../../data/campusData';
import { InterventionResolutionBarChart } from '../charts/AnalyticsCharts';
import { SlideFrameImage } from '../SlideFrameImage';

export function Slide04Mentorship() {
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [customMessage, setCustomMessage] = useState<string>(
    MENTORSHIP_STAGES[0].outreachTemplate
  );
  const [copied, setCopied] = useState<boolean>(false);

  const activeStage = MENTORSHIP_STAGES[activeStepIdx];

  const handleSelectStage = (idx: number) => {
    setActiveStepIdx(idx);
    setCustomMessage(MENTORSHIP_STAGES[idx].outreachTemplate);
    setCopied(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(customMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <section aria-labelledby="slide-4-heading" className="space-y-6">
      <div className="grid grid-cols-1 items-stretch gap-8 rounded-3xl border border-[#E7E2DA] bg-white p-6 md:p-10 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#0F6B5D]">
              Slide 04 of 06 <span aria-hidden="true">·</span> Faculty Mentorship Playbook
            </p>
            <h2
              id="slide-4-heading"
              className="font-display text-balance text-2xl font-bold tracking-tight text-[#1A2220] sm:text-3xl"
            >
              From early alert to supportive study recovery
            </h2>
            <p className="text-sm leading-relaxed text-[#52605C]">
              Detection only works when paired with human mentorship. Explore each step of the
              faculty playbook and see how early flags resolve into completed coursework by Week 10.
            </p>
          </div>

          <SlideFrameImage
            src={SLIDE_IMAGES.slide4}
            alt="Teacher guiding a small group of students by a sunlit glass whiteboard in a bright classroom"
            caption="Small-group whiteboard workshops turn tricky midterm concepts into collaborative milestones."
            aspectClass="aspect-[4/3]"
          />

          <InterventionResolutionBarChart />
        </div>

        <div className="flex flex-col justify-between gap-6 lg:col-span-7">
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {MENTORSHIP_STAGES.map((stage, idx) => {
              const isActive = idx === activeStepIdx;
              return (
                <button
                  key={stage.step}
                  type="button"
                  onClick={() => handleSelectStage(idx)}
                  className={`cursor-pointer rounded-xl border p-3.5 text-left transition-colors ${
                    isActive
                      ? 'border-[#0F6B5D] bg-[#EDF5F2] text-[#1A2220]'
                      : 'border-[#E7E2DA] bg-white text-[#52605C] hover:border-[#CFC8BC] hover:bg-[#FAF8F5]'
                  }`}
                >
                  <p
                    className={`font-mono-tabular text-xs font-semibold ${
                      isActive ? 'text-[#0F6B5D]' : 'text-[#87928E]'
                    }`}
                  >
                    Step {stage.step}
                  </p>
                  <p className="mt-1 text-xs font-semibold leading-snug text-[#1A2220]">
                    {stage.title.replace(/^\d+\.\s*/, '')}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="space-y-5 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E7E2DA] pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-[#1A2220]">
                  {activeStage.title}
                </h3>
                <p className="mt-0.5 text-xs font-medium text-[#0F6B5D]">
                  Outcome benchmark: {activeStage.resolutionRate}
                </p>
              </div>
              <span className="text-xs font-medium text-[#B45309]">
                Target Window: {activeStage.timeframe}
              </span>
            </div>

            <p className="text-sm leading-relaxed text-[#52605C]">{activeStage.summary}</p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#E7E2DA] bg-white p-4">
                <p className="text-xs font-semibold text-[#6E7A76]">Faculty Workflow</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#1A2220]">
                  {activeStage.teacherAction}
                </p>
              </div>
              <div className="rounded-xl border border-[#E7E2DA] bg-white p-4">
                <p className="text-xs font-semibold text-[#6E7A76]">Student Experience</p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#1A2220]">
                  {activeStage.studentExperience}
                </p>
              </div>
            </div>

            <div className="space-y-2 border-t border-[#E7E2DA] pt-4">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="outreach-template"
                  className="text-xs font-semibold text-[#1A2220]"
                >
                  Editable Faculty Outreach Message
                </label>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-[#D8D1C7] bg-white px-3 py-1 text-xs font-medium text-[#1A2220] transition-colors hover:bg-[#F2EFE9]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#0F6B5D]" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy Message
                    </>
                  )}
                </button>
              </div>
              <textarea
                id="outreach-template"
                rows={4}
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                className="w-full rounded-xl border border-[#D8D1C7] bg-white p-3 text-sm leading-relaxed text-[#1A2220] focus:border-[#0F6B5D] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-[#E7E2DA] bg-white p-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-[#6E7A76]">Median Response Time</p>
              <p className="font-mono-tabular mt-1 text-xl font-bold text-[#1A2220]">18 hrs</p>
            </div>
            <div>
              <p className="text-xs text-[#6E7A76]">1-on-1 Meetings Held</p>
              <p className="font-mono-tabular mt-1 text-xl font-bold text-[#0F6B5D]">188</p>
            </div>
            <div>
              <p className="text-xs text-[#6E7A76]">Midterm Recovery Rate</p>
              <p className="font-mono-tabular mt-1 text-xl font-bold text-[#0F6B5D]">84.6%</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
