import { StudentRecord } from '../types/student';

export interface CreateStudentPayload {
  name: string;
  department: string;
  year: string;
  advisor: string;
  attendanceRate: number;
  missedAssignments: number;
  lmsLoginsPerWeek: number;
  midtermScore: number;
}

export interface WalkthroughPayload {
  facultyName: string;
  email: string;
  department: string;
}

export async function fetchStudents(): Promise<StudentRecord[]> {
  const res = await fetch('/api/students');
  if (!res.ok) {
    throw new Error('Failed to load cohort students');
  }
  const data = (await res.json()) as { students: StudentRecord[] };
  return data.students;
}

export async function createStudent(payload: CreateStudentPayload): Promise<StudentRecord> {
  const res = await fetch('/api/students', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Could not save student assessment');
  }
  const data = (await res.json()) as { student: StudentRecord };
  return data.student;
}

export async function createCheckInNote(
  studentId: string,
  payload: { advisor: string; note: string; actionTaken: string }
): Promise<StudentRecord> {
  const res = await fetch(`/api/students/${encodeURIComponent(studentId)}/notes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Could not save check-in note');
  }
  const data = (await res.json()) as { student: StudentRecord };
  return data.student;
}

export async function submitWalkthroughRequest(payload: WalkthroughPayload): Promise<void> {
  const res = await fetch('/api/walkthrough', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'Could not submit walkthrough request');
  }
}
