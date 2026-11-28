import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Header } from './components/Header';
import { Slide01Overview } from './components/slides/Slide01Overview';
import { Slide02Signals } from './components/slides/Slide02Signals';
import { Slide03Cohort } from './components/slides/Slide03Cohort';
import { Slide04Mentorship } from './components/slides/Slide04Mentorship';
import { Slide05Outcomes } from './components/slides/Slide05Outcomes';
import { Slide06Rollout } from './components/slides/Slide06Rollout';
import { INITIAL_STUDENTS, SLIDES } from './data/campusData';
import { createCheckInNote, createStudent, fetchStudents } from './services/api';
import { StudentRecord } from './types/student';

export default function App() {
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const [direction, setDirection] = useState<number>(1);
  const [students, setStudents] = useState<StudentRecord[]>(INITIAL_STUDENTS);

  useEffect(() => {
    let active = true;
    fetchStudents()
      .then((serverStudents) => {
        if (active && Array.isArray(serverStudents) && serverStudents.length > 0) {
          setStudents(serverStudents);
        }
      })
      .catch(() => {
        // Retain initial fallback cohort if backend is restarting
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSelectSlide = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(SLIDES.length - 1, index));
      if (clamped === activeSlide) return;
      setDirection(clamped > activeSlide ? 1 : -1);
      setActiveSlide(clamped);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeSlide]
  );

  const handleJumpToCohort = useCallback(() => {
    handleSelectSlide(2);
  }, [handleSelectSlide]);

  const handleAddStudent = useCallback(async (studentInput: StudentRecord): Promise<StudentRecord> => {
    try {
      const saved = await createStudent({
        name: studentInput.name,
        department: studentInput.department,
        year: studentInput.year,
        advisor: studentInput.advisor,
        attendanceRate: studentInput.attendanceRate,
        missedAssignments: studentInput.missedAssignments,
        lmsLoginsPerWeek: studentInput.lmsLoginsPerWeek,
        midtermScore: studentInput.midtermScore,
      });
      setStudents((prev) => [saved, ...prev]);
      return saved;
    } catch {
      setStudents((prev) => [studentInput, ...prev]);
      return studentInput;
    }
  }, []);

  const handleAddNote = useCallback(
    async (studentId: string, advisor: string, note: string, actionTaken: string) => {
      try {
        const updated = await createCheckInNote(studentId, { advisor, note, actionTaken });
        setStudents((prev) =>
          prev.map((student) => (student.id === studentId ? updated : student))
        );
      } catch {
        const todayLabel = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });
        setStudents((prev) =>
          prev.map((student) =>
            student.id === studentId
              ? {
                  ...student,
                  lastCheckIn: 'Today',
                  notes: [
                    {
                      id: `note-${Date.now()}`,
                      date: todayLabel,
                      advisor,
                      note,
                      actionTaken,
                    },
                    ...student.notes,
                  ],
                }
              : student
          )
        );
      }
    },
    []
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' && activeSlide < SLIDES.length - 1) {
        handleSelectSlide(activeSlide + 1);
      } else if (e.key === 'ArrowLeft' && activeSlide > 0) {
        handleSelectSlide(activeSlide - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeSlide, handleSelectSlide]);

  const renderSlideByIndex = (index: number) => {
    switch (index) {
      case 0:
        return (
          <Slide01Overview
            students={students}
            onNextSlide={() => handleSelectSlide(1)}
            onJumpToCohort={handleJumpToCohort}
          />
        );
      case 1:
        return <Slide02Signals />;
      case 2:
        return (
          <Slide03Cohort
            students={students}
            onAddStudent={handleAddStudent}
            onAddNote={handleAddNote}
          />
        );
      case 3:
        return <Slide04Mentorship />;
      case 4:
        return <Slide05Outcomes />;
      case 5:
        return (
          <Slide06Rollout
            students={students}
            onRestartSlides={() => handleSelectSlide(0)}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1A2220]">
      <Header
        activeSlide={activeSlide}
        onSelectSlide={handleSelectSlide}
        onJumpToCohort={handleJumpToCohort}
      />

      <main className="mx-auto max-w-[1280px] space-y-6 px-6 py-8">
        {/* Side-by-Side Slide Tabs + Prev/Next Bar */}
        <section
          aria-label="Slide Navigation"
          className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E7E2DA] pb-5"
        >
          <div
            role="tablist"
            aria-label="Slides side by side"
            className="flex flex-wrap items-center gap-2"
          >
            {SLIDES.map((slide) => {
              const isActive = activeSlide === slide.index;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectSlide(slide.index)}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B5D] ${
                    isActive
                      ? 'bg-[#0F6B5D] text-white'
                      : 'border border-[#E7E2DA] bg-white text-[#52605C] hover:border-[#0F6B5D]/40 hover:text-[#1A2220]'
                  }`}
                >
                  <span className="font-mono-tabular mr-1.5 opacity-80">
                    0{slide.index + 1}
                  </span>
                  {slide.navLabel}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <span className="font-mono-tabular text-xs font-medium text-[#6E7A76]">
              Slide 0{activeSlide + 1} / 0{SLIDES.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleSelectSlide(activeSlide - 1)}
                disabled={activeSlide === 0}
                aria-label="Previous slide"
                className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-xl border border-[#E7E2DA] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1A2220] transition-colors hover:bg-[#F2EFE9] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => handleSelectSlide(activeSlide + 1)}
                disabled={activeSlide === SLIDES.length - 1}
                aria-label="Next slide"
                className="inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-xl bg-[#0F6B5D] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B5348] disabled:cursor-not-allowed disabled:opacity-45"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Single Expanded Active Slide Viewport */}
        <div className="overflow-hidden">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeSlide}
              custom={direction}
              initial={{ opacity: 0, x: direction * 36 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -36 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {renderSlideByIndex(activeSlide)}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Horizontal Slide Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E7E2DA] bg-white px-6 py-4">
          <button
            type="button"
            onClick={() => handleSelectSlide(activeSlide - 1)}
            disabled={activeSlide === 0}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-[#D8D1C7] bg-white px-4 py-2 text-sm font-medium text-[#1A2220] transition-colors hover:bg-[#FAF8F5] disabled:cursor-not-allowed disabled:opacity-45"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous Slide
          </button>

          <div className="text-center">
            <p className="text-xs font-semibold text-[#1A2220]">
              {SLIDES[activeSlide].chapterTitle}
            </p>
            <p className="mt-0.5 text-xs text-[#6E7A76]">{SLIDES[activeSlide].subtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => handleSelectSlide(activeSlide + 1)}
            disabled={activeSlide === SLIDES.length - 1}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#0F6B5D] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#0B5348] disabled:cursor-not-allowed disabled:opacity-45"
          >
            Next Slide
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </main>

      <footer className="mt-10 border-t border-[#E7E2DA] bg-white">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-[#6E7A76]">
          <p className="font-medium text-[#1A2220]">
            Student Academic Support &amp; Early Risk Detection
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {SLIDES.map((slide) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => handleSelectSlide(slide.index)}
                className={`cursor-pointer hover:text-[#1A2220] hover:underline ${
                  activeSlide === slide.index ? 'font-semibold text-[#0F6B5D]' : ''
                }`}
              >
                0{slide.index + 1}. {slide.navLabel}
              </button>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
