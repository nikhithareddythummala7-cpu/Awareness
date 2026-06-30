import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  getAdminStudents,
  getAdminPerformance,
  getAdminAssignments,
  assignQuiz,
  deleteAssignment,
  getAdminModules,
  createModule,
  updateModule,
  deleteModule as deleteModuleAPI,
  getAdminCertifications,
  getAdminAnalytics,
} from '../services/api';
import '../styles/AdminPanel.css';

const MODULES = [
  { slug: 'phishing', label: 'Phishing Awareness', icon: '🎣' },
  { slug: 'malware', label: 'Malware Defense', icon: '🦠' },
  { slug: 'password', label: 'Password Hygiene', icon: '🔑' },
];

const MODULE_MAP = Object.fromEntries(MODULES.map((m) => [m.slug, m]));

const moduleCategories = [
  { value: 'phishing', label: 'Phishing Awareness' },
  { value: 'malware', label: 'Malware Defense' },
  { value: 'password', label: 'Password Hygiene' },
];

const difficulties = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

const initialModuleForm = {
  title: '',
  slug: '',
  description: '',
  content: '',
  category: 'phishing',
  difficulty: 'beginner',
  order: 0,
};

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : '—';
}

function formatPercent(value) {
  return typeof value === 'number' ? `${value}%` : '—';
}

export default function AdminPanel() {
  const { adminTab } = useParams();
  const navigate = useNavigate();
  const tab = adminTab || 'overview';

  const [students, setStudents] = useState([]);
  const [performance, setPerformance] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [modules, setModules] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  const [selStudent, setSelStudent] = useState('');
  const [selModule, setSelModule] = useState('phishing');
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [assigning, setAssigning] = useState(false);

  const [moduleForm, setModuleForm] = useState(initialModuleForm);
  const [editingModuleSlug, setEditingModuleSlug] = useState('');
  const [savingModule, setSavingModule] = useState(false);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [studentsRes, perfRes, assignRes, modulesRes, certRes, analyticsRes] = await Promise.all([
        getAdminStudents(),
        getAdminPerformance(),
        getAdminAssignments(),
        getAdminModules(),
        getAdminCertifications(),
        getAdminAnalytics(),
      ]);

      setStudents(studentsRes.data);
      setPerformance(perfRes.data);
      setAssignments(assignRes.data);
      setModules(modulesRes.data);
      setCertifications(certRes.data);
      setAnalytics(analyticsRes.data);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to load admin data.';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  useEffect(() => {
    const allowedTabs = ['overview', 'students', 'performance', 'assign', 'assignments', 'modules', 'certificates', 'analytics'];
    if (adminTab && !allowedTabs.includes(adminTab)) {
      navigate('/admin', { replace: true });
    }
  }, [adminTab, navigate]);

  const refreshModules = async () => {
    try {
      const { data } = await getAdminModules();
      setModules(data);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not refresh modules.');
    }
  };

  const refreshCertifications = async () => {
    try {
      const { data } = await getAdminCertifications();
      setCertifications(data);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not refresh certifications.');
    }
  };

  const refreshAnalytics = async () => {
    try {
      const { data } = await getAdminAnalytics();
      setAnalytics(data);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not refresh analytics.');
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selStudent) return toast.error('Select a student first.');

    setAssigning(true);
    try {
      const { data } = await assignQuiz({
        studentId: selStudent,
        moduleSlug: selModule,
        dueDate: dueDate || undefined,
        note,
      });
      setAssignments((prev) => [data, ...prev]);
      toast.success(`Quiz assigned to ${data.assignedTo.name}.`);
      setSelStudent('');
      setDueDate('');
      setNote('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed.');
    } finally {
      setAssigning(false);
    }
  };

  const handleDeleteAssignment = async (id) => {
    try {
      await deleteAssignment(id);
      setAssignments((prev) => prev.filter((a) => a._id !== id));
      toast.success('Assignment removed.');
    } catch {
      toast.error('Could not remove assignment.');
    }
  };

  const resetModuleForm = () => {
    setModuleForm(initialModuleForm);
    setEditingModuleSlug('');
  };

  const handleModuleSave = async (e) => {
    e.preventDefault();
    if (!moduleForm.title || !moduleForm.slug || !moduleForm.description || !moduleForm.content) {
      return toast.error('Please complete all module fields.');
    }

    setSavingModule(true);

    try {
      if (editingModuleSlug) {
        await updateModule(editingModuleSlug, moduleForm);
        toast.success('Module updated successfully.');
      } else {
        await createModule(moduleForm);
        toast.success('Module created successfully.');
      }
      await refreshModules();
      resetModuleForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save module.');
    } finally {
      setSavingModule(false);
    }
  };

  const handleEditModule = (module) => {
    setModuleForm({
      title: module.title || '',
      slug: module.slug || '',
      description: module.description || '',
      content: module.content || '',
      category: module.category || 'phishing',
      difficulty: module.difficulty || 'beginner',
      order: module.order ?? 0,
    });
    setEditingModuleSlug(module.slug);
    navigate('/admin/modules');
  };

  const handleDeleteModule = async (slug) => {
    if (!window.confirm('Remove this module? This cannot be undone.')) return;

    try {
      await deleteModuleAPI(slug);
      await refreshModules();
      toast.success('Module deleted successfully.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete module.');
    }
  };

  if (loading) return <div className="admin-page"><div className="loading">Loading admin dashboard...</div></div>;

  const totalStudents = students.length;
  const certified = students.filter((s) => s.certified).length;
  const openAssign = assignments.filter((a) => !a.completed).length;
  const avgOverall = students.length
    ? Math.round(
        students.filter((s) => s.avgScore !== null).reduce((a, s) => a + (s.avgScore ?? 0), 0) /
          (students.filter((s) => s.avgScore !== null).length || 1)
      )
    : 0;

  return (
    <div className="admin-page">
      <div className="admin-hero">
        <div>
          <h1>Admin Panel</h1>
          <p>Full CyberShield administration: students, content, assignments, certificates, and analytics.</p>
        </div>
        <div className="admin-role-badge">👑 Administrator</div>
      </div>

      <div className="admin-stats-row">
        <div className="admin-stat-card">
          <div className="ast-icon">👥</div>
          <div className="ast-num">{totalStudents}</div>
          <div className="ast-label">Total Students</div>
        </div>
        <div className="admin-stat-card">
          <div className="ast-icon">📈</div>
          <div className="ast-num">{analytics?.avgScore ?? avgOverall}%</div>
          <div className="ast-label">Average Score</div>
        </div>
        <div className="admin-stat-card">
          <div className="ast-icon">🎓</div>
          <div className="ast-num">{analytics?.totalCertifications ?? certified}</div>
          <div className="ast-label">Certificates Issued</div>
        </div>
        <div className="admin-stat-card">
          <div className="ast-icon">⚡</div>
          <div className="ast-num">{analytics?.passRate ?? 0}%</div>
          <div className="ast-label">Pass Rate</div>
        </div>
      </div>

      {tab === 'overview' && (
        <div className="admin-section">
          <h2 className="admin-section-title">Overview</h2>
          <div className="admin-banner">
            <div>
              Keep your training content and quizzes up to date, monitor student progress, and verify certification readiness from one place.
            </div>
            <div className="assignments-banner-sub">Use the tabs to manage modules, assignments, analytics, and certificates.</div>
          </div>

          <div className="admin-dashboard-grid">
            <div className="admin-summary-card">
              <h3>Training Progress</h3>
              <p>{certified} students have earned a CyberShield certification.</p>
              <p>{analytics?.moduleCompletion?.phishing ?? 0} phishing, {analytics?.moduleCompletion?.malware ?? 0} malware, and {analytics?.moduleCompletion?.password ?? 0} password assessments passed.</p>
            </div>
            <div className="admin-summary-card">
              <h3>Current Load</h3>
              <p>{openAssign} active assignments in progress.</p>
              <p>{assignments.length} total assignment requests tracked.</p>
            </div>
            <div className="admin-summary-card">
              <h3>Top Performers</h3>
              {analytics?.topStudents?.length ? (
                <ul className="top-student-list">
                  {analytics.topStudents.map((student) => (
                    <li key={student._id}>
                      <span>{student.name}</span>
                      <strong>{student.avgScore}%</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <p>No top performers yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'students' && (
        <div className="admin-section">
          <h2 className="admin-section-title">All Students</h2>
          {students.length === 0 ? (
            <div className="admin-empty">No students registered yet.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Modules Done</th>
                    <th>Quizzes Taken</th>
                    <th>Avg Score</th>
                    <th>Best per Module</th>
                    <th>Certified</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s._id}>
                      <td>
                        <div className="student-name">{s.name}</div>
                        <div className="student-email">{s.email}</div>
                      </td>
                      <td>
                        <span className="admin-pill">{s.completedModules.length}/3</span>
                      </td>
                      <td>{s.quizzesTaken}</td>
                      <td>
                        {s.avgScore !== null ? (
                          <span className={s.avgScore >= 70 ? 'score-good' : 'score-low'}>
                            {s.avgScore}%
                          </span>
                        ) : '—'}
                      </td>
                      <td>
                        <div className="module-best-row">
                          {MODULES.map((m) => (
                            <span
                              key={m.slug}
                              className={`module-best-chip ${s.moduleBest[m.slug] != null ? (s.moduleBest[m.slug] >= 70 ? 'chip-pass' : 'chip-fail') : 'chip-none'}`}
                            >
                              {m.icon} {s.moduleBest[m.slug] != null ? `${s.moduleBest[m.slug]}%` : '—'}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td>
                        {s.certified ? <span className="badge-cert">✅ Yes</span> : <span className="badge-no">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'performance' && (
        <div className="admin-section">
          <h2 className="admin-section-title">All Quiz Results</h2>
          {performance.length === 0 ? (
            <div className="admin-empty">No quiz results yet.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Module</th>
                    <th>Score</th>
                    <th>Result</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {performance.map((r) => (
                    <tr key={r._id}>
                      <td>
                        <div className="student-name">{r.user?.name || 'Unknown'}</div>
                        <div className="student-email">{r.user?.email}</div>
                      </td>
                      <td>
                        <span className="module-label-chip">
                          {MODULE_MAP[r.moduleSlug]?.icon} {r.moduleLabel}
                        </span>
                      </td>
                      <td>
                        <strong>{r.percentage}%</strong>
                        <span className="score-frac"> ({r.score}/{r.totalQuestions})</span>
                      </td>
                      <td>
                        <span className={r.percentage >= 70 ? 'tag-pass' : 'tag-fail'}>
                          {r.percentage >= 70 ? 'PASS' : 'FAIL'}
                        </span>
                      </td>
                      <td className="date-cell">{formatDate(r.completedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'assign' && (
        <div className="admin-section">
          <h2 className="admin-section-title">Assign a Quiz</h2>
          <div className="assign-layout">
            <form className="assign-form" onSubmit={handleAssign}>
              <div className="assign-field">
                <label>Select Student</label>
                <select value={selStudent} onChange={(e) => setSelStudent(e.target.value)} required>
                  <option value="">— Choose a student —</option>
                  {students.map((s) => (
                    <option key={s._id} value={s._id}>{s.name} ({s.email})</option>
                  ))}
                </select>
              </div>

              <div className="assign-field">
                <label>Quiz Module</label>
                <div className="module-choice-row">
                  {MODULES.map((m) => (
                    <button
                      type="button"
                      key={m.slug}
                      className={`module-choice-btn ${selModule === m.slug ? 'chosen' : ''}`}
                      onClick={() => setSelModule(m.slug)}
                    >
                      <span>{m.icon}</span>
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="assign-field">
                <label>Due Date <span className="optional">(optional)</span></label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="assign-field">
                <label>Note to Student <span className="optional">(optional)</span></label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. Focus on URL spoofing techniques."
                  rows={3}
                />
              </div>

              <button type="submit" className="btn-primary btn-large" disabled={assigning}>
                {assigning ? 'Assigning...' : 'Assign Quiz →'}
              </button>
            </form>

            <div className="assign-hint-card">
              <div className="hint-icon">💡</div>
              <h3>How Assignments Work</h3>
              <ul>
                <li>The student will see the assigned quiz highlighted on their dashboard.</li>
                <li>When they complete the quiz, the assignment is automatically marked done.</li>
                <li>You can remove an assignment at any time from the Assignments tab.</li>
                <li>A student can only have one active assignment per module at a time.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {tab === 'assignments' && (
        <div className="admin-section">
          <h2 className="admin-section-title">All Assignments</h2>
          {assignments.length === 0 ? (
            <div className="admin-empty">No assignments created yet. Go to <button className="link-btn" onClick={() => navigate('/admin/assign')}>Assign Quiz</button> to create one.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Module</th>
                    <th>Due Date</th>
                    <th>Status</th>
                    <th>Note</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((a) => (
                    <tr key={a._id}>
                      <td>
                        <div className="student-name">{a.assignedTo?.name}</div>
                        <div className="student-email">{a.assignedTo?.email}</div>
                      </td>
                      <td>
                        <span className="module-label-chip">
                          {MODULE_MAP[a.moduleSlug]?.icon} {a.moduleLabel}
                        </span>
                      </td>
                      <td className="date-cell">{a.dueDate ? formatDate(a.dueDate) : '—'}</td>
                      <td>
                        {a.completed ? <span className="badge-cert">✅ Done</span> : <span className="badge-pending-a">⏳ Pending</span>}
                      </td>
                      <td className="note-cell">{a.note || '—'}</td>
                      <td>
                        <button className="btn-remove" onClick={() => handleDeleteAssignment(a._id)} title="Remove assignment">
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'modules' && (
        <div className="admin-section">
          <h2 className="admin-section-title">Learning Modules</h2>
          <div className="admin-dashboard-grid admin-module-grid">
            <div className="module-management-card">
              <h3>{editingModuleSlug ? 'Edit Module' : 'Create Module'}</h3>
              <form className="assign-form" onSubmit={handleModuleSave}>
                <div className="assign-field">
                  <label>Title</label>
                  <input
                    value={moduleForm.title}
                    onChange={(e) => setModuleForm({ ...moduleForm, title: e.target.value })}
                    placeholder="Module title"
                    required
                  />
                </div>
                <div className="assign-field">
                  <label>Slug</label>
                  <input
                    value={moduleForm.slug}
                    onChange={(e) => setModuleForm({ ...moduleForm, slug: e.target.value.trim().toLowerCase() })}
                    placeholder="module-slug"
                    required
                    disabled={!!editingModuleSlug}
                  />
                </div>
                <div className="assign-field">
                  <label>Category</label>
                  <select
                    value={moduleForm.category}
                    onChange={(e) => setModuleForm({ ...moduleForm, category: e.target.value })}
                  >
                    {moduleCategories.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                <div className="assign-field">
                  <label>Difficulty</label>
                  <select
                    value={moduleForm.difficulty}
                    onChange={(e) => setModuleForm({ ...moduleForm, difficulty: e.target.value })}
                  >
                    {difficulties.map((option) => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                <div className="assign-field">
                  <label>Description</label>
                  <textarea
                    rows={3}
                    value={moduleForm.description}
                    onChange={(e) => setModuleForm({ ...moduleForm, description: e.target.value })}
                    required
                  />
                </div>
                <div className="assign-field">
                  <label>Lesson Content</label>
                  <textarea
                    rows={5}
                    value={moduleForm.content}
                    onChange={(e) => setModuleForm({ ...moduleForm, content: e.target.value })}
                    required
                  />
                </div>
                <div className="assign-field">
                  <label>Display Order</label>
                  <input
                    type="number"
                    min="0"
                    value={moduleForm.order}
                    onChange={(e) => setModuleForm({ ...moduleForm, order: Number(e.target.value) })}
                  />
                </div>
                <div className="assign-action-row">
                  <button type="submit" className="btn-primary btn-large" disabled={savingModule}>
                    {savingModule ? 'Saving...' : editingModuleSlug ? 'Update Module' : 'Create Module'}
                  </button>
                  {editingModuleSlug && (
                    <button type="button" className="btn-secondary" onClick={resetModuleForm}>
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div>
              <div className="assignments-banner admin-module-banner">
                <div className="assignments-banner-header">
                  <span className="assignments-banner-title">Module Library</span>
                  <p className="assignments-banner-sub">Review and manage all CyberShield learning modules in one place.</p>
                </div>
                <div className="assigned-quiz-list">
                  {modules.map((module) => (
                    <div key={module._id} className="assigned-quiz-item module-card">
                      <div>
                        <div className="aq-label">{module.title}</div>
                        <div className="aq-note">{module.category} • {module.difficulty} • Order {module.order}</div>
                      </div>
                      <div className="aq-actions">
                        <button className="btn-small" onClick={() => handleEditModule(module)}>Edit</button>
                        <button className="btn-remove" onClick={() => handleDeleteModule(module.slug)} title="Delete module">✕</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'certificates' && (
        <div className="admin-section">
          <h2 className="admin-section-title">Issued Certificates</h2>
          {certifications.length === 0 ? (
            <div className="admin-empty">No certificates have been issued yet.</div>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Score</th>
                    <th>Issued</th>
                  </tr>
                </thead>
                <tbody>
                  {certifications.map((cert) => (
                    <tr key={cert._id}>
                      <td>
                        <div className="student-name">{cert.user?.name || 'Unknown'}</div>
                        <div className="student-email">{cert.user?.email}</div>
                      </td>
                      <td>{cert.percentage}%</td>
                      <td>{formatDate(cert.issuedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === 'analytics' && (
        <div className="admin-section">
          <h2 className="admin-section-title">Analytics</h2>
          <div className="admin-dashboard-grid">
            <div className="admin-summary-card">
              <h3>Performance Summary</h3>
              <p>Average quiz score: {analytics?.avgScore ?? '—'}%</p>
              <p>Pass rate: {analytics?.passRate ?? '—'}%</p>
            </div>
            <div className="admin-summary-card">
              <h3>Certification Growth</h3>
              <p>{analytics?.totalCertifications ?? '—'} certificates issued.</p>
              <p>{analytics?.certificationRate ?? '—'}% of students certified.</p>
            </div>
            <div className="admin-summary-card">
              <h3>Module Success</h3>
              <p>Phishing passed: {analytics?.moduleCompletion?.phishing ?? 0}</p>
              <p>Malware passed: {analytics?.moduleCompletion?.malware ?? 0}</p>
              <p>Password passed: {analytics?.moduleCompletion?.password ?? 0}</p>
            </div>
          </div>

          <div className="admin-table-wrap" style={{ marginTop: '1.5rem' }}>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Top Student</th>
                  <th>Avg Score</th>
                  <th>Quizzes Taken</th>
                  <th>Certified</th>
                </tr>
              </thead>
              <tbody>
                {(analytics?.topStudents?.length ? analytics.topStudents : []).map((student) => (
                  <tr key={student._id}>
                    <td>
                      <div className="student-name">{student.name}</div>
                      <div className="student-email">{student.email}</div>
                    </td>
                    <td>{student.avgScore}%</td>
                    <td>{student.quizzesTaken}</td>
                    <td>{student.certified ? '✅ Yes' : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
