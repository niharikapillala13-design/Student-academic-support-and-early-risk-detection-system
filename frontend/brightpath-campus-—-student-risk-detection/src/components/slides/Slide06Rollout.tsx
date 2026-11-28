import { FormEvent, useState } from 'react';
import { CheckCircle2, Download } from 'lucide-react';
import { SLIDE_IMAGES } from '../../data/campusData';
import { submitWalkthroughRequest } from '../../services/api';
import { StudentRecord } from '../../types/student';
import { SlideFrameImage } from '../SlideFrameImage';

interface Slide06RolloutProps {
  students: StudentRecord[];
  onRestartSlides: () => void;
}

export function Slide06Rollout({ students, onRestartSlides }: Slide06RolloutProps) {
  const [facultyName, setFacultyName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('Computer Science');
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const highCount = students.filter((s) => s.riskTier === 'High Priority').length;
  const watchCount = students.filter((s) => s.riskTier === 'Watchlist').length;
  const okCount = students.filter((s) => s.riskTier === 'On Track').length;

  const handleExportCsv = () => {
    const link = document.createElement('a');
    link.href = '/api/students/export.csv';
    link.download = 'student-academic-support-cohort.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!facultyName.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailValid) {
      setErrorMsg('Please enter a valid institutional email address.');
      return;
    }
    setErrorMsg('');
    setIsSubmitting(true);
    try {
      await submitWalkthroughRequest({
        facultyName: facultyName.trim(),
        email: email.trim(),
        department,
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit request. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="slide-6-heading" className="space-y-6">
      <div className="grid grid-cols-1 items-stretch gap-8 rounded-3xl border border-[#E7E2DA] bg-white p-6 md:p-10 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 lg:col-span-6">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wide text-[#0F6B5D]">
              Slide 06 of 06 <span aria-hidden="true">·</span> Campus Success &amp; Rollout
            </p>
            <h2
              id="slide-6-heading"
              className="font-display text-balance text-2xl font-bold tracking-tight text-[#1A2220] sm:text-3xl"
            >
              Helping every cohort cross the finish line together
            </h2>
            <p className="text-sm leading-relaxed text-[#52605C]">
              Download the live cohort CSV report for your next department advising sync, or request
              a customized pilot walkthrough for your faculty team.
            </p>
          </div>

          <SlideFrameImage
            src={SLIDE_IMAGES.slide6}
            alt="Smiling college students walking with their proud professor in a blooming spring campus quad"
            caption="Spring term showcase: confident students celebrating course completion alongside faculty mentors."
            aspectClass="aspect-[16/10]"
          />

          <div className="space-y-4 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-5">
            <div className="grid grid-cols-3 gap-4 border-b border-[#E7E2DA] pb-4 text-center">
              <div>
                <p className="text-xs text-[#6E7A76]">High Priority</p>
                <p className="font-mono-tabular mt-1 text-xl font-bold text-[#C2410C]">
                  {highCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6E7A76]">Watchlist</p>
                <p className="font-mono-tabular mt-1 text-xl font-bold text-[#B45309]">
                  {watchCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#6E7A76]">On Track</p>
                <p className="font-mono-tabular mt-1 text-xl font-bold text-[#0F6B5D]">
                  {okCount}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#1A2220]">
                  Export Current Cohort Summary
                </p>
                <p className="text-xs text-[#52605C]">
                  Includes all {students.length} students, risk scores, and primary signals (CSV)
                </p>
              </div>
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-[#D8D1C7] bg-white px-4 py-2 text-sm font-semibold text-[#1A2220] transition-colors hover:bg-[#F2EFE9]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download CSV
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-[#ECE7DF] bg-[#FAF8F5] p-6 md:p-8 lg:col-span-6">
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <h3 className="font-display text-xl font-bold text-[#1A2220]">
                  Request a Department Walkthrough
                </h3>
                <p className="mt-1 text-sm text-[#52605C]">
                  Share your department details to receive a sample roster import template and
                  advisor setup guide.
                </p>
              </div>

              <label className="block text-xs font-semibold text-[#52605C]">
                Faculty or Advisor Name
                <input
                  type="text"
                  value={facultyName}
                  onChange={(e) => setFacultyName(e.target.value)}
                  placeholder="e.g., Dr. Lakshmi Narayana"
                  className="mt-1.5 w-full rounded-xl border border-[#D8D1C7] bg-white px-3.5 py-2.5 text-sm text-[#1A2220] placeholder:text-[#87928E] focus:border-[#0F6B5D] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-semibold text-[#52605C]">
                Institutional Email
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="advisor@university.edu"
                  className="mt-1.5 w-full rounded-xl border border-[#D8D1C7] bg-white px-3.5 py-2.5 text-sm text-[#1A2220] placeholder:text-[#87928E] focus:border-[#0F6B5D] focus:outline-none"
                />
              </label>

              <label className="block text-xs font-semibold text-[#52605C]">
                Primary Department
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-[#D8D1C7] bg-white px-3.5 py-2.5 text-sm text-[#1A2220] focus:border-[#0F6B5D] focus:outline-none"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Mechanical Eng.">Mechanical Engineering</option>
                  <option value="Business Admin">Business Administration</option>
                  <option value="Life Sciences">Life Sciences</option>
                  <option value="Student Counseling Center">Student Counseling Center</option>
                </select>
              </label>

              {errorMsg && (
                <p role="alert" className="text-xs font-medium text-[#C2410C]">
                  {errorMsg}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cursor-pointer whitespace-nowrap shrink-0 rounded-xl bg-[#0F6B5D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0B5348] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? 'Submitting...' : 'Request Onboarding Kit'}
                </button>
                <button
                  type="button"
                  onClick={onRestartSlides}
                  className="cursor-pointer whitespace-nowrap shrink-0 text-sm font-medium text-[#52605C] hover:text-[#1A2220] hover:underline"
                >
                  Back to Slide 01
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col justify-center space-y-4 py-6">
              <div className="inline-flex items-center gap-2 text-[#0F6B5D]">
                <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                <span className="font-display text-xl font-bold text-[#1A2220]">
                  Onboarding Kit Reserved
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[#52605C]">
                Thank you, <strong className="text-[#1A2220]">{facultyName}</strong>. A setup guide
                for <strong className="text-[#1A2220]">{department}</strong> has been prepared for{' '}
                <span className="font-mono-tabular text-[#1A2220]">{email}</span>.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFacultyName('');
                    setEmail('');
                  }}
                  className="cursor-pointer rounded-xl border border-[#D8D1C7] bg-white px-4 py-2 text-sm font-medium text-[#1A2220] hover:bg-[#FAF8F5]"
                >
                  Submit Another Request
                </button>
                <button
                  type="button"
                  onClick={onRestartSlides}
                  className="cursor-pointer rounded-xl bg-[#0F6B5D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B5348]"
                >
                  Back to Slide 01
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 border-t border-[#E7E2DA] pt-5 sm:grid-cols-3">
            <div>
              <p className="font-mono-tabular text-xs font-semibold text-[#0F6B5D]">Week 1</p>
              <p className="mt-0.5 text-xs font-semibold text-[#1A2220]">Roster Sync</p>
              <p className="mt-0.5 text-xs text-[#6E7A76]">Import attendance &amp; LMS feeds</p>
            </div>
            <div>
              <p className="font-mono-tabular text-xs font-semibold text-[#0F6B5D]">Week 2</p>
              <p className="mt-0.5 text-xs font-semibold text-[#1A2220]">Advisor Setup</p>
              <p className="mt-0.5 text-xs text-[#6E7A76]">Assign department cohorts</p>
            </div>
            <div>
              <p className="font-mono-tabular text-xs font-semibold text-[#0F6B5D]">Week 3+</p>
              <p className="mt-0.5 text-xs font-semibold text-[#1A2220]">Early Outreach</p>
              <p className="mt-0.5 text-xs text-[#6E7A76]">Track check-ins &amp; retention</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
