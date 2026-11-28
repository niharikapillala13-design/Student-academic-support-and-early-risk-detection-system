import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import dotenv from 'dotenv';
import {
  addCheckInNote,
  addStudentRecord,
  buildStudentsCsv,
  calculateRiskAssessment,
  getAllStudents,
  saveWalkthroughRequest,
} from './server/store.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '64kb' }));

function asTrimmedString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function asBoundedNumber(value: unknown, min: number, max: number, fallback: number): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, Math.round(num)));
}

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'student-academic-support' });
});

app.get('/api/students', (req: Request, res: Response) => {
  const tier = typeof req.query.tier === 'string' ? req.query.tier : '';
  const department = typeof req.query.department === 'string' ? req.query.department : '';

  let students = getAllStudents();
  if (tier && tier !== 'All') {
    students = students.filter((s) => s.riskTier === tier);
  }
  if (department && department !== 'All') {
    students = students.filter((s) => s.department === department);
  }

  res.json({ students });
});

app.get('/api/students/export.csv', (_req: Request, res: Response) => {
  const students = getAllStudents();
  const csv = buildStudentsCsv(students);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="student-academic-support-cohort.csv"');
  res.send(csv);
});

app.post('/api/students', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const name = asTrimmedString(body.name, 80);
  const department = asTrimmedString(body.department, 60) || 'Computer Science';
  const year = asTrimmedString(body.year, 20) || 'Year 1';
  const advisor = asTrimmedString(body.advisor, 80) || 'Faculty Advisor';

  if (name.length < 2) {
    res.status(400).json({ error: 'Student name must be at least 2 characters.' });
    return;
  }

  const attendanceRate = asBoundedNumber(body.attendanceRate, 0, 100, 75);
  const missedAssignments = asBoundedNumber(body.missedAssignments, 0, 10, 0);
  const lmsLoginsPerWeek = asBoundedNumber(body.lmsLoginsPerWeek, 0, 20, 6);
  const midtermScore = asBoundedNumber(body.midtermScore, 0, 100, 72);

  const student = addStudentRecord({
    name,
    department,
    year,
    advisor,
    attendanceRate,
    missedAssignments,
    lmsLoginsPerWeek,
    midtermScore,
  });

  res.status(201).json({ student });
});

app.post('/api/students/:id/notes', (req: Request, res: Response) => {
  const studentId = asTrimmedString(req.params.id, 30);
  const body = (req.body ?? {}) as Record<string, unknown>;
  const note = asTrimmedString(body.note, 500);
  const advisor = asTrimmedString(body.advisor, 80);
  const actionTaken = asTrimmedString(body.actionTaken, 300);

  if (!studentId || !note) {
    res.status(400).json({ error: 'A valid student ID and check-in note are required.' });
    return;
  }

  const updated = addCheckInNote(studentId, { advisor, note, actionTaken });
  if (!updated) {
    res.status(404).json({ error: 'Student record not found.' });
    return;
  }

  res.json({ student: updated });
});

app.post('/api/risk/simulate', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const assessment = calculateRiskAssessment({
    attendanceRate: asBoundedNumber(body.attendanceRate, 0, 100, 75),
    missedAssignments: asBoundedNumber(body.missedAssignments, 0, 10, 2),
    lmsLoginsPerWeek: asBoundedNumber(body.lmsLoginsPerWeek, 0, 20, 5),
    midtermScore: asBoundedNumber(body.midtermScore, 0, 100, 70),
  });
  res.json({ assessment });
});

app.post('/api/walkthrough', (req: Request, res: Response) => {
  const body = (req.body ?? {}) as Record<string, unknown>;
  const facultyName = asTrimmedString(body.facultyName, 80);
  const email = asTrimmedString(body.email, 120);
  const department = asTrimmedString(body.department, 80) || 'Computer Science';

  if (facultyName.length < 2) {
    res.status(400).json({ error: 'Please enter your full name.' });
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    res.status(400).json({ error: 'Please enter a valid institutional email address.' });
    return;
  }

  const request = saveWalkthroughRequest({ facultyName, email, department });
  res.status(201).json({ request });
});

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*path', (_req: Request, res: Response) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
