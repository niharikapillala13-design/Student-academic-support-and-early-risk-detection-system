import { SLIDES } from '../data/campusData';

interface HeaderProps {
  activeSlide: number;
  onSelectSlide: (index: number) => void;
  onJumpToCohort: () => void;
}

export function Header({ activeSlide, onSelectSlide, onJumpToCohort }: HeaderProps) {
  const navSlides = SLIDES.slice(0, 5);

  return (
    <header className="sticky top-0 z-30 border-b border-[#E7E2DA] bg-[#FAF8F5]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-4">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onSelectSlide(0)}
          className="font-display cursor-pointer whitespace-nowrap shrink-0 text-lg font-bold tracking-tight text-[#1A2220] transition-colors hover:text-[#0F6B5D] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F6B5D]"
        >
          Student Academic Support
        </button>

        {/* Zone 2: 5 clean single-line navigation links */}
        <nav aria-label="Slide sections" className="hidden items-center gap-6 md:flex">
          {navSlides.map((slide) => {
            const isActive = activeSlide === slide.index;
            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => onSelectSlide(slide.index)}
                className={`cursor-pointer whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F6B5D] ${
                  isActive
                    ? 'border-[#0F6B5D] text-[#0F6B5D]'
                    : 'border-transparent text-[#52605C] hover:border-[#CFC8BC] hover:text-[#1A2220]'
                }`}
              >
                {slide.navLabel}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onJumpToCohort}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#0F6B5D] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0B5348] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F6B5D]"
          >
            Assess Student
          </button>
        </div>
      </div>
    </header>
  );
}
