import { useMemo, useState, FormEvent } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { SLIDE_IMAGES } from '../../data/campusData';
import {
  RiskTier,
  StudentRecord,
  calculateRiskAssessment,
} from '../../types/student';
import { SlideFrameImage } from '../SlideFrameImage';

interface Slide03CohortProps {
  students: StudentRecord[];
  onAddStudent: (student: StudentRecord) => Promise<StudentRecord>;
  onAddNote: (
    studentId: string,
    advisor: string,
    note: string,
    actionTaken: string
  ) => Promise<void>;
}

function StatusLabel({ tier }: { tier: RiskTier }) {
  if (tier === 'High Priority') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#C2410C]">
        <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        High Priority
      </span>
    );
  }
  if (tier === 'Watchlist') {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#B45309]">
        <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Watchlist
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-semibold text-[#0F6B5D]">
      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      On Track
    </span>
  );
}

function AttendanceSparkline({ values }: { values: number[] }) {
  const width = 200;
  const height = 56;
  const min = 40;
  const max = 100;
  const points = values
    .map((val, idx) => {
      const x = (idx / Math.max(1, values.length - 1)) * (width - 14) + 7;
      const y = height - ((val - min) / (max - min)) * (height - 14) - 7;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-14 w-full max-w-[200px]"
      role="img"
      aria-label="6-week attendance trend"
    >
      <polyline
        fill="none"
        stroke="#0F6B5D"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
      {values.map((val, idx) => {
        const x = (idx / Math.max(1, values.length - 1)) * (width - 14) + 7;
        const y = height - ((val - min) / (max - min)) * (height - 14) - 7;
        return <circle key={idx} cx={x} cy={y} r="3" fill="#0F6B5D" />;
      })}
    </svg>
  );
}

function StudentBenchmarkBars({ student }: { student: StudentRecord }) {
  const metrics = [
    { label: 'Attendance', value: student.attendanceRate, benchmark: 88 },
    {
      label: 'Portal Logins',
      value: Math.min(100, Math.round((student.lmsLoginsPerWeek / 14) * 100)),
      benchmark: 72,
    },
    {
      label: 'Assignments Done',
      value: Math.max(0, 100 - student.missedAssignments * 12),
      benchmark: 90,
    },
    { label: 'Midterm Score', value: student.midtermScore, benchmark: 78 },
  ];

  return (
    <div className="space-y-2.5 border-b border-[#E7E2DA] pb-4">
      <div className="flex items-center justify-between text-[11px] text-[#6E7A76]">
        <span className="font-semibold text-[#1A2220]">Student vs. Class Benchmark</span>
        <span>Marker = target</span>
      </div>
      <div className="space-y-2">
        {metrics.map((m) => (
          <div key={m.label} className="space-y-1">
            <div className="flex justify-between text-xs">
              <span className="text-[#52605C]">{m.label}</span>
              <span className="font-mono-tabular font-semibold text-[#1A2220]">{m.value}%</span>
            </div>
            <div className="relative h-2 w-full overflow-hidden rounded-full bg-[#ECE7DF]">
              <div
                className={`h-full rounded-full ${
                  m.value >= m.benchmark ? 'bg-[#0F6B5D]' : 'bg-[#D97706]'
                }`}
                style={{ width: `${m.value}%` }}
              />
              <div
                className="absolute inset-y-0 w-0.5 bg-[#1A2220]"
                style={{ left: `${m.benchmark}%` }}
                title={`Benchmark: ${m.benchmark}%`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Slide03Cohort({
  students,
  onAddStudent,
  onAddNote,
}: Slide03CohortProps) {
  const [tierFilter, setTierFilter] = useState<'All' | RiskTier>('All');
  const [deptFilter, setDeptFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string>(students[0]?.id ?? '');
  const [isAddOpen, setIsAddOpen] = useState<boolean>(false);

  const [noteText, setNoteText] = useState('');
  const [actionText, setActionText] = useState('');
  const [noteSavedMsg, setNoteSavedMsg] = useState('');

  const [newName, setNewName] = useState('');
  const [newDept, setNewDept] = useState('Computer Science');
  const [newYear, setNewYear] = useState('Year 2');
  const [newAdvisor, setNewAdvisor] = useState('Prof. Kavitha Rao');
  const [newAttendance, setNewAttendance] = useState(74);
  const [newMissed, setNewMissed] = useState(2);
  const [newLms, setNewLms] = useState(5);
  const [newMidterm, setNewMidterm] = useState(69);

  const departments = useMemo(() => {
    const set = new Set(students.map((s) => s.department));
    return ['All', ...Array.from(set)];
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students
      .filter((s) => {
        if (tierFilter !== 'All' && s.riskTier !== tierFilter) return false;
        if (deptFilter !== 'All' && s.department !== deptFilter) return false;
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          return (
            s.name.toLowerCase().includes(q) ||
            s.id.toLowerCase().includes(q) ||
            s.advisor.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => b.riskScore - a.riskScore);
  }, [students, tierFilter, deptFilter, searchQuery]);

  const selectedStudent =
    students.find((s) => s.id === selectedId) ?? filteredStudents[0] ?? null;

  const handleSaveNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedStudent || !noteText.trim()) return;
    await onAddNote(
      selectedStudent.id,
      selectedStudent.advisor,
      noteText.trim(),
      actionText.trim() || 'Follow-up scheduled with student'
    );
    setNoteText('');
    setActionText('');
    setNoteSavedMsg('Check-in logged.');
    setTimeout(() => setNoteSavedMsg(''), 3000);
  };

  const handleCreateStudent = async (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const assessment = calculateRiskAssessment({
      attendanceRate: newAttendance,
      missedAssignments: newMissed,
      lmsLoginsPerWeek: newLms,
      midtermScore: newMidterm,
    });
    const newId = `STU-${Math.floor(2300 + Math.random() * 690)}`;
    const record: StudentRecord = {
      id: newId,
      name: newName.trim(),
      department: newDept,
      year: newYear,
      advisor: newAdvisor,
      attendanceRate: newAttendance,
      missedAssignments: newMissed,
      lmsLoginsPerWeek: newLms,
      midtermScore: newMidterm,
      gpa: Number(Math.max(1.8, Math.min(4.0, newMidterm / 24)).toFixed(2)),
      weeklyAttendance: [
        Math.min(100, newAttendance + 10),
        Math.min(100, newAttendance + 7),
        Math.min(100, newAttendance + 4),
        newAttendance + 2,
        newAttendance,
        newAttendance,
      ],
      riskScore: assessment.score,
      riskTier: assessment.tier,
      primarySignal: assessment.primaryDriver,
      lastCheckIn: 'Just assessed',
      notes: [],
    };
    const saved = await onAddStudent(record);
    setSelectedId(saved.id);
    setNewName('');
    setIsAddOpen(false);
  };

  return (
    <section aria-labelledby="slide-3-heading" className="space-y-6">
      <div className="rounded-3xl border border-[#E7E2DA] bg-white p-6 md:p-8">
        <div className="grid grid-cols-1 items-center gap-8 border-b border-[#EFECE6] pb-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-[#0F6B5D]">
              Slide 03 of 06 <span aria-hidden="true">·</span> Live Faculty Cohort Triage
            </p>
            <h2
              id="slide-3-heading"
              className="font-display text-balance text-2xl font-bold tracking-tight text-[#1A2220] sm:text-3xl"
            >
              Prioritize student outreach across large lecture cohorts
            </h2>
            <p className="max-w-2xl text-sm leading-relaxed text-[#52605C]">
              Even in 200-seat lecture halls, advisors can filter students by support priority,
              compare individual metrics against course benchmarks, add new student assessments, and
              log mentoring notes.
            </p>
          </div>
          <div className="lg:col-span-6">
            <SlideFrameImage
              src={SLIDE_IMAGES.slide3}
              alt="Elevated wide view of a bright sunlit university lecture hall with professor presenting charts"
              caption="Tracking engagement across large lecture cohorts ensures quiet students are never overlooked."
              aspectClass="aspect-[16/9]"
            />
          </div>
        </div>

        {/* Toolbar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-[#F2EFE9] p-1">
            {(['All', 'High Priority', 'Watchlist', 'On Track'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setTierFilter(tier)}
                className={`cursor-pointer whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                  tierFilter === tier
                    ? 'bg-white text-[#1A2220] shadow-sm'
                    : 'text-[#52605C] hover:text-[#1A2220]'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#87928E]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student or ID..."
                aria-label="Search student or ID"
                className="w-52 rounded-lg border border-[#D8D1C7] bg-white py-2 pl-9 pr-3 text-sm text-[#1A2220] placeholder:text-[#87928E] focus:border-[#0F6B5D] focus:outline-none"
              />
            </div>

            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              aria-label="Filter by department"
              className="rounded-lg border border-[#D8D1C7] bg-white px-3 py-2 text-sm text-[#1A2220] focus:border-[#0F6B5D] focus:outline-none"
            >
              {departments.map((d) => (
                <option key={d} value={d}>
                  {d === 'All' ? 'All Departments' : d}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setIsAddOpen(true)}
              className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#0F6B5D] px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0B5348]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Assess Student
            </button>
          </div>
        </div>

        {/* Main Cohort Split */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="overflow-x-auto rounded-2xl border border-[#E7E2DA] lg:col-span-7">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#E7E2DA] bg-[#FAF8F5] text-xs font-medium text-[#6E7A76]">
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">Department</th>
                  <th className="px-4 py-3 text-right">Attendance</th>
                  <th className="px-4 py-3 text-right">Risk Score</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6]">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-10 text-center text-sm text-[#6E7A76]">
                      No students match the current filter.{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setTierFilter('All');
                          setDeptFilter('All');
                          setSearchQuery('');
                        }}
                        className="cursor-pointer font-medium text-[#0F6B5D] hover:underline"
                      >
                        Reset filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const isSelected = selectedStudent?.id === student.id;
                    return (
                      <tr
                        key={student.id}
                        onClick={() => setSelectedId(student.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#EDF5F2]' : 'hover:bg-[#FAF8F5]'
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="font-semibold text-[#1A2220]">{student.name}</div>
                          <div className="font-mono-tabular text-xs text-[#6E7A76]">
                            {student.id} · {student.year}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[#52605C]">{student.department}</td>
                        <td className="font-mono-tabular px-4 py-3 text-right text-[#1A2220]">
                          {student.attendanceRate}%
                        </td>
                        <td className="font-mono-tabular px-4 py-3 text-right font-semibold text-[#1A2220]">
                          {student.riskScore}
                        </td>
                        <td className="px-4 py-3">
                          <StatusLabel tier={student.riskTier} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Right Student Detail Panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E7E2DA] bg-[#FAF8F5] p-5 lg:col-span-5">
            {selectedStudent ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3 border-b border-[#E7E2DA] pb-4">
                  <div>
                    <p className="font-mono-tabular text-xs text-[#6E7A76]">
                      {selectedStudent.id} <span aria-hidden="true">·</span>{' '}
                      {selectedStudent.department}
                    </p>
                    <h3 className="font-display mt-1 text-xl font-bold text-[#1A2220]">
                      {selectedStudent.name}
                    </h3>
                    <p className="text-xs text-[#52605C]">
                      Advisor: {selectedStudent.advisor} · Last check-in:{' '}
                      {selectedStudent.lastCheckIn}
                    </p>
                  </div>
                  <StatusLabel tier={selectedStudent.riskTier} />
                </div>

                <div className="flex items-center justify-between gap-4 border-b border-[#E7E2DA] pb-4">
                  <div>
                    <p className="text-xs font-medium text-[#6E7A76]">Primary Risk Signal</p>
                    <p className="mt-0.5 text-sm font-medium text-[#1A2220]">
                      {selectedStudent.primarySignal}
                    </p>
                    <p className="font-mono-tabular mt-1 text-xs text-[#6E7A76]">
                      GPA {selectedStudent.gpa.toFixed(2)} · {selectedStudent.missedAssignments}{' '}
                      missed tasks
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="mb-1 text-[11px] text-[#6E7A76]">6-Wk Attendance</p>
                    <AttendanceSparkline values={selectedStudent.weeklyAttendance} />
                  </div>
                </div>

                <StudentBenchmarkBars student={selectedStudent} />

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#1A2220]">
                    Recent Faculty Check-Ins ({selectedStudent.notes.length})
                  </p>
                  {selectedStudent.notes.length === 0 ? (
                    <p className="text-xs text-[#6E7A76]">
                      No intervention notes logged yet. Student is maintaining steady academic
                      rhythm.
                    </p>
                  ) : (
                    <ul className="max-h-32 space-y-2 overflow-y-auto pr-1">
                      {selectedStudent.notes.map((n) => (
                        <li
                          key={n.id}
                          className="rounded-xl border border-[#E7E2DA] bg-white p-3 text-xs"
                        >
                          <div className="flex justify-between text-[#6E7A76]">
                            <span className="font-medium text-[#1A2220]">{n.advisor}</span>
                            <span>{n.date}</span>
                          </div>
                          <p className="mt-1 text-[#52605C]">{n.note}</p>
                          <p className="mt-1 font-medium text-[#0F6B5D]">Action: {n.actionTaken}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <form onSubmit={handleSaveNote} className="space-y-2.5 border-t border-[#E7E2DA] pt-4">
                  <p className="text-xs font-semibold text-[#1A2220]">Log Teacher Check-In</p>
                  <input
                    type="text"
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="Observation (e.g., met after lab, discussed schedule)"
                    className="w-full rounded-lg border border-[#D8D1C7] bg-white px-3 py-2 text-xs text-[#1A2220] placeholder:text-[#87928E] focus:border-[#0F6B5D] focus:outline-none"
                    required
                  />
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={actionText}
                      onChange={(e) => setActionText(e.target.value)}
                      placeholder="Support action (e.g., tutoring Thursday 4 PM)"
                      className="w-full rounded-lg border border-[#D8D1C7] bg-white px-3 py-2 text-xs text-[#1A2220] placeholder:text-[#87928E] focus:border-[#0F6B5D] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="cursor-pointer whitespace-nowrap shrink-0 rounded-lg bg-[#1A2220] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2C3835]"
                    >
                      Save Note
                    </button>
                  </div>
                  {noteSavedMsg && (
                    <p className="text-xs font-medium text-[#0F6B5D]">{noteSavedMsg}</p>
                  )}
                </form>
              </div>
            ) : (
              <p className="text-sm text-[#6E7A76]">Select a student row to inspect details.</p>
            )}
          </div>
        </div>
      </div>

      {/* Add Student Modal */}
      {isAddOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A2220]/40 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-student-modal-title"
        >
          <div className="w-full max-w-lg rounded-2xl border border-[#E7E2DA] bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#EFECE6] pb-4">
              <h3
                id="add-student-modal-title"
                className="font-display text-lg font-bold text-[#1A2220]"
              >
                Assess &amp; Add Student to Cohort
              </h3>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label="Close modal"
                className="cursor-pointer rounded-md p-1.5 text-[#52605C] hover:bg-[#FAF8F5] hover:text-[#1A2220]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block text-xs font-medium text-[#52605C]">
                  Student Full Name
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g., Rohan Deshmukh"
                    className="mt-1 w-full rounded-lg border border-[#D8D1C7] px-3 py-2 text-sm text-[#1A2220] focus:border-[#0F6B5D] focus:outline-none"
                  />
                </label>
                <label className="block text-xs font-medium text-[#52605C]">
                  Department
                  <select
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#D8D1C7] px-3 py-2 text-sm text-[#1A2220] focus:border-[#0F6B5D] focus:outline-none"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Mechanical Eng.">Mechanical Eng.</option>
                    <option value="Business Admin">Business Admin</option>
                    <option value="Life Sciences">Life Sciences</option>
                  </select>
                </label>
                <label className="block text-xs font-medium text-[#52605C]">
                  Academic Year
                  <select
                    value={newYear}
                    onChange={(e) => setNewYear(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#D8D1C7] px-3 py-2 text-sm text-[#1A2220] focus:border-[#0F6B5D] focus:outline-none"
                  >
                    <option value="Year 1">Year 1</option>
                    <option value="Year 2">Year 2</option>
                    <option value="Year 3">Year 3</option>
                    <option value="Year 4">Year 4</option>
                  </select>
                </label>
                <label className="block text-xs font-medium text-[#52605C]">
                  Assigned Advisor
                  <input
                    type="text"
                    required
                    value={newAdvisor}
                    onChange={(e) => setNewAdvisor(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-[#D8D1C7] px-3 py-2 text-sm text-[#1A2220] focus:border-[#0F6B5D] focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4 rounded-xl border border-[#ECE7DF] bg-[#FAF8F5] p-4 sm:grid-cols-4">
                <label className="block text-xs font-medium text-[#52605C]">
                  Attendance %
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={newAttendance}
                    onChange={(e) => setNewAttendance(Number(e.target.value))}
                    className="font-mono-tabular mt-1 w-full rounded-md border border-[#D8D1C7] bg-white px-2.5 py-1.5 text-sm text-[#1A2220]"
                  />
                </label>
                <label className="block text-xs font-medium text-[#52605C]">
                  Missed Tasks
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={newMissed}
                    onChange={(e) => setNewMissed(Number(e.target.value))}
                    className="font-mono-tabular mt-1 w-full rounded-md border border-[#D8D1C7] bg-white px-2.5 py-1.5 text-sm text-[#1A2220]"
                  />
                </label>
                <label className="block text-xs font-medium text-[#52605C]">
                  LMS / Week
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={newLms}
                    onChange={(e) => setNewLms(Number(e.target.value))}
                    className="font-mono-tabular mt-1 w-full rounded-md border border-[#D8D1C7] bg-white px-2.5 py-1.5 text-sm text-[#1A2220]"
                  />
                </label>
                <label className="block text-xs font-medium text-[#52605C]">
                  Midterm %
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={newMidterm}
                    onChange={(e) => setNewMidterm(Number(e.target.value))}
                    className="font-mono-tabular mt-1 w-full rounded-md border border-[#D8D1C7] bg-white px-2.5 py-1.5 text-sm text-[#1A2220]"
                  />
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="cursor-pointer rounded-lg border border-[#D8D1C7] px-4 py-2 text-sm font-medium text-[#52605C] hover:bg-[#FAF8F5]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="cursor-pointer rounded-lg bg-[#0F6B5D] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0B5348]"
                >
                  Calculate &amp; Add Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
