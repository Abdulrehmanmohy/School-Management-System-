import * as dotenv from 'dotenv';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  createNoticeRecord,
  createRouteRecord,
  createStaffRecord,
  createStudentRecord,
  deleteNoticeRecord,
  getBootstrapData,
  getOrCreateUser,
  markStudentFeePaid,
  setSchoolOpenSetting,
  toggleStaffPayrollStatus,
  updateNoticeRecord,
  updateStaffRecord,
  updateStudentRecord,
  updateUserRole,
  upsertAttendanceRows,
} from './src/db/repository.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env['PORT'] || 3000);
const isProduction = process.env['NODE_ENV'] === 'production';

const app = express();
app.use(express.json({ limit: '1mb' }));

// Health check (no DB probe)
app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

// Protected bootstrap payload synced to authenticated Firebase user
app.get('/api/bootstrap', requireAuth, async (req: AuthRequest, res) => {
  try {
    const uid = req.user!.uid;
    const email = req.user!.email ?? '';
    const name = typeof req.user!.name === 'string' ? req.user!.name : undefined;
    const user = await getOrCreateUser(uid, email, name);
    const data = await getBootstrapData(user.role);
    res.json({ user, ...data });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to load school data';
    res.status(500).json({ error: message });
  }
});

// Switch active demo/portal role for authenticated user
app.patch('/api/session/role', requireAuth, async (req: AuthRequest, res) => {
  try {
    const role = req.body?.role;
    if (role !== 'admin' && role !== 'clerk' && role !== 'teacher') {
      res.status(400).json({ error: 'Invalid role' });
      return;
    }
    const updated = await updateUserRole(req.user!.uid, role);
    res.json({ user: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update role';
    res.status(500).json({ error: message });
  }
});

// Students
app.post('/api/students', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id, rollNo, name, fatherName, className, category, phone, monthlyFee, annualFundAmount, busRouteId } =
      req.body ?? {};
    if (!name || !fatherName || !className) {
      res.status(400).json({ error: 'Student name, father name, and class are required.' });
      return;
    }
    const created = await createStudentRecord({
      id: String(id || `stu-${Date.now()}`),
      rollNo: String(rollNo || `#2026-0${Math.floor(700 + Math.random() * 250)}`),
      name: String(name).trim(),
      fatherName: String(fatherName).trim(),
      className: String(className).trim(),
      category: String(category || 'class1-10'),
      phone: String(phone || '0300-0000000').trim(),
      monthlyFee: Number(monthlyFee) || 18500,
      annualFundAmount: Number(annualFundAmount) || 12000,
      busRouteId: busRouteId ? String(busRouteId) : null,
    });
    res.status(201).json({ student: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create student';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/students/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const updated = await updateStudentRecord(String(req.params.id), {
      name: req.body?.name,
      fatherName: req.body?.fatherName,
      className: req.body?.className,
      category: req.body?.category,
      phone: req.body?.phone,
      monthlyFee: req.body?.monthlyFee !== undefined ? Number(req.body.monthlyFee) : undefined,
      annualFundAmount:
        req.body?.annualFundAmount !== undefined ? Number(req.body.annualFundAmount) : undefined,
      busRouteId: req.body?.busRouteId,
    });
    if (!updated) {
      res.status(404).json({ error: 'Student not found' });
      return;
    }
    res.json({ student: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update student';
    res.status(500).json({ error: message });
  }
});

// Fees
app.post('/api/fees/:studentId/mark-paid', requireAuth, async (req: AuthRequest, res) => {
  try {
    const updated = await markStudentFeePaid(
      String(req.params.studentId),
      typeof req.body?.billingMonth === 'string' ? req.body.billingMonth : '2026-12'
    );
    if (!updated) {
      res.status(404).json({ error: 'Student not found' });
      return;
    }
    res.json({ student: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to mark fee paid';
    res.status(500).json({ error: message });
  }
});

// Staff & Salaries (Admin only)
app.post('/api/staff', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
    if (user.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required' });
      return;
    }
    const { id, name, role, joiningDate, baseSalary, deduction, statusTag } = req.body ?? {};
    if (!name || !role) {
      res.status(400).json({ error: 'Staff name and role are required.' });
      return;
    }
    const created = await createStaffRecord({
      id: String(id || `stf-${Date.now()}`),
      name: String(name).trim(),
      role: String(role).trim(),
      joiningDate: String(joiningDate || 'Dec 21, 2026').trim(),
      baseSalary: Number(baseSalary) || 60000,
      deduction: Number(deduction) || 0,
      statusTag: String(statusTag || 'Active'),
    });
    res.status(201).json({ staff: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create staff member';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/staff/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
    if (user.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required' });
      return;
    }
    const updated = await updateStaffRecord(String(req.params.id), {
      name: req.body?.name,
      role: req.body?.role,
      joiningDate: req.body?.joiningDate,
      baseSalary: req.body?.baseSalary !== undefined ? Number(req.body.baseSalary) : undefined,
      deduction: req.body?.deduction !== undefined ? Number(req.body.deduction) : undefined,
      statusTag: req.body?.statusTag,
    });
    if (!updated) {
      res.status(404).json({ error: 'Staff member not found' });
      return;
    }
    res.json({ staff: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update staff member';
    res.status(500).json({ error: message });
  }
});

app.post('/api/staff/:id/toggle-paid', requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await getOrCreateUser(req.user!.uid, req.user!.email ?? '');
    if (user.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden: Admin access required' });
      return;
    }
    const updated = await toggleStaffPayrollStatus(String(req.params.id));
    if (!updated) {
      res.status(404).json({ error: 'Staff member not found' });
      return;
    }
    res.json({ staff: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to toggle payroll';
    res.status(500).json({ error: message });
  }
});

// Transport Routes
app.post('/api/routes', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id, vehicleLabel, routeTitle, driverName, driverPhone } = req.body ?? {};
    if (!vehicleLabel || !routeTitle || !driverName) {
      res.status(400).json({ error: 'Vehicle label, route title, and driver name are required.' });
      return;
    }
    const created = await createRouteRecord({
      id: String(id || `route-${Date.now()}`),
      vehicleLabel: String(vehicleLabel).trim(),
      routeTitle: String(routeTitle).trim(),
      driverName: String(driverName).trim(),
      driverPhone: String(driverPhone || '0300-0000000').trim(),
    });
    res.status(201).json({ route: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create route';
    res.status(500).json({ error: message });
  }
});

// Notices & School Status
app.patch('/api/settings/school-status', requireAuth, async (req: AuthRequest, res) => {
  try {
    const schoolOpen = await setSchoolOpenSetting(Boolean(req.body?.schoolOpen));
    res.json({ schoolOpen });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update status';
    res.status(500).json({ error: message });
  }
});

app.post('/api/notices', requireAuth, async (req: AuthRequest, res) => {
  try {
    const { id, category, title, description, dateLabel } = req.body ?? {};
    if (!title || !description) {
      res.status(400).json({ error: 'Title and description are required.' });
      return;
    }
    const created = await createNoticeRecord({
      id: String(id || `not-${Date.now()}`),
      category: String(category || 'urgent'),
      title: String(title).trim(),
      description: String(description).trim(),
      dateLabel: String(dateLabel || 'Dec 21, 2026').trim(),
    });
    res.status(201).json({ notice: created });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to create notice';
    res.status(500).json({ error: message });
  }
});

app.patch('/api/notices/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    const updated = await updateNoticeRecord(String(req.params.id), {
      category: req.body?.category,
      title: req.body?.title,
      description: req.body?.description,
      dateLabel: req.body?.dateLabel,
    });
    if (!updated) {
      res.status(404).json({ error: 'Notice not found' });
      return;
    }
    res.json({ notice: updated });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to update notice';
    res.status(500).json({ error: message });
  }
});

app.delete('/api/notices/:id', requireAuth, async (req: AuthRequest, res) => {
  try {
    await deleteNoticeRecord(String(req.params.id));
    res.json({ deleted: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to delete notice';
    res.status(500).json({ error: message });
  }
});

// Attendance Sync
app.post('/api/attendance/sync', requireAuth, async (req: AuthRequest, res) => {
  try {
    const rows = Array.isArray(req.body?.rows) ? req.body.rows : [];
    const synced = await upsertAttendanceRows(rows);
    res.json({ attendance: synced });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to sync attendance';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`School Management server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
