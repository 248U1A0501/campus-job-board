/* ================================================================
   CAMPUS JOB BOARD — server.js
   Express + Mongoose backend API
   Connects to MongoDB Atlas and serves REST endpoints for the
   frontend pages (post-job.html, jobs.html, tracker.html).
   ================================================================ */

'use strict';

require('dotenv').config();
const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
const path     = require('path');

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────
app.use(cors());                      // allow requests from browser
app.use(express.json());              // parse JSON request bodies
app.use(express.static(path.join(__dirname))); // serve all HTML/CSS/JS files

// ── MongoDB Connection ────────────────────────────────────────────
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log('✅  Connected to MongoDB Atlas — campusjobs'))
  .catch(err => {
    console.error('❌  MongoDB connection error:', err.message);
    console.error('⚠️   Server will keep running, but DB features will not work.');
    console.error('⚠️   Please check your MONGO_URI / password in .env and restart.');
  });

// ═══════════════════════════════════════════════════════════════════
//  SCHEMAS & MODELS
// ═══════════════════════════════════════════════════════════════════

/* ── Timeline Step (sub-document used in Application) ─────────── */
const timelineStepSchema = new mongoose.Schema({
  step:        { type: String, required: true },
  date:        { type: String, required: true },
  desc:        { type: String, default: '' },
  status:      { type: String, default: 'active' }, // completed | active | success-state | rejected-state
  isInterview: { type: Boolean, default: false },
  time:        { type: String, default: '' },
  loc:         { type: String, default: '' }
}, { _id: false });

/* ── Job (posted via post-job.html) ───────────────────────────── */
const jobSchema = new mongoose.Schema({
  title:            { type: String, required: true, trim: true },
  dept:             { type: String, required: true, trim: true },
  type:             { type: String, required: true, default: 'Part-time' },
  hours:            { type: Number, required: true, min: 1, max: 40 },
  salary:           { type: Number, required: true, min: 8, max: 50 },
  location:         { type: String, required: true, trim: true },
  deadline:         { type: String, required: true },
  supervisor:       { type: String, required: true, trim: true },
  email:            { type: String, required: true, trim: true, lowercase: true },
  skills:           { type: [String], default: [] },
  description:      { type: String, required: true },
  responsibilities: { type: [String], default: [] },
  postedTime:       { type: String, default: 'Just Posted' },
  status:           { type: String, default: 'Open' }   // Open | Closed
}, { timestamps: true });

/* ── Application (tracked via tracker.html) ───────────────────── */
const applicationSchema = new mongoose.Schema({
  title:       { type: String, required: true, trim: true },
  dept:        { type: String, required: true, trim: true },
  logoText:    { type: String, default: 'JB' },
  logoBg:      { type: String, default: 'linear-gradient(135deg,#2563EB,#3B82F6)' },
  hours:       { type: String, default: '' },
  salary:      { type: String, default: '' },
  salaryNum:   { type: Number, default: 0 },
  supervisor:  { type: String, default: '' },
  dateApplied: { type: String, default: '' },
  status:      {
    type: String,
    enum: ['Applied', 'Under Review', 'Interview Scheduled', 'Selected', 'Rejected'],
    default: 'Applied'
  },
  timeline:    { type: [timelineStepSchema], default: [] }
}, { timestamps: true });

const Job         = mongoose.model('Job',         jobSchema);
const Application = mongoose.model('Application', applicationSchema);

// ═══════════════════════════════════════════════════════════════════
//  JOBS ENDPOINTS
// ═══════════════════════════════════════════════════════════════════

/**
 * GET /api/jobs
 * Returns all open jobs, newest first.
 */
app.get('/api/jobs', async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json({ success: true, data: jobs });
  } catch (err) {
    console.error('GET /api/jobs error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch jobs.' });
  }
});

/**
 * GET /api/jobs/:id
 * Returns a single job by its Mongo _id.
 */
app.get('/api/jobs/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    res.json({ success: true, data: job });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch job.' });
  }
});

/**
 * POST /api/jobs
 * Creates a new job listing.
 * Body: { title, dept, type, hours, salary, location, deadline,
 *         supervisor, email, skills, description, responsibilities }
 */
app.post('/api/jobs', async (req, res) => {
  try {
    const {
      title, dept, type, hours, salary, location, deadline,
      supervisor, email, skills, description, responsibilities
    } = req.body;

    // Basic server-side validation
    if (!title || !dept || !hours || !salary || !location || !deadline || !supervisor || !email) {
      return res.status(400).json({ success: false, message: 'All required fields must be provided.' });
    }

    const job = await Job.create({
      title, dept, type, hours: Number(hours), salary: Number(salary),
      location, deadline, supervisor, email,
      skills:           Array.isArray(skills) ? skills : [],
      description:      description || '',
      responsibilities: Array.isArray(responsibilities) ? responsibilities : [],
      postedTime:       'Just Posted'
    });

    res.status(201).json({ success: true, data: job });
  } catch (err) {
    console.error('POST /api/jobs error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to create job.' });
  }
});

/**
 * DELETE /api/jobs/:id
 * Deletes a job listing.
 */
app.delete('/api/jobs/:id', async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    res.json({ success: true, message: 'Job deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete job.' });
  }
});

// ═══════════════════════════════════════════════════════════════════
//  APPLICATIONS ENDPOINTS
// ═══════════════════════════════════════════════════════════════════

/**
 * GET /api/applications
 * Returns all applications, newest first.
 */
app.get('/api/applications', async (req, res) => {
  try {
    const apps = await Application.find().sort({ createdAt: -1 });
    res.json({ success: true, data: apps });
  } catch (err) {
    console.error('GET /api/applications error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to fetch applications.' });
  }
});

/**
 * POST /api/applications
 * Creates a new tracker application entry.
 * Body: { title, dept, logoText, logoBg, hours, salary, salaryNum,
 *         supervisor, dateApplied, status, timeline }
 */
app.post('/api/applications', async (req, res) => {
  try {
    const app_data = req.body;
    if (!app_data.title || !app_data.dept) {
      return res.status(400).json({ success: false, message: 'title and dept are required.' });
    }

    const application = await Application.create(app_data);
    res.status(201).json({ success: true, data: application });
  } catch (err) {
    console.error('POST /api/applications error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to create application.' });
  }
});

/**
 * PATCH /api/applications/:id
 * Partial update — used for status changes and timeline updates
 * (e.g. "Accept Offer" action in tracker).
 * Body: any subset of application fields.
 */
app.patch('/api/applications/:id', async (req, res) => {
  try {
    const updated = await Application.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ success: false, message: 'Application not found.' });
    res.json({ success: true, data: updated });
  } catch (err) {
    console.error('PATCH /api/applications error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to update application.' });
  }
});

/**
 * DELETE /api/applications/:id
 * Withdraws (deletes) an application.
 */
app.delete('/api/applications/:id', async (req, res) => {
  try {
    const deleted = await Application.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Application not found.' });
    res.json({ success: true, message: 'Application withdrawn.' });
  } catch (err) {
    console.error('DELETE /api/applications error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to withdraw application.' });
  }
});

// ── Health check ──────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    status: 'OK',
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// ── 404 fallback for unknown API routes ───────────────────────────
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API route not found.' });
});

// ── Start server ─────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀  Campus Job Board server running → http://localhost:${PORT}`);
  console.log(`📋  API base URL: http://localhost:${PORT}/api`);
});
