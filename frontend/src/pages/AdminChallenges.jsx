import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import {
  getAdminChallenges,
  createChallenge,
  updateChallenge,
  deleteChallenge,
  getChallengeStats,
} from '../services/api';
import '../styles/AdminPanel.css';
import '../styles/CyberFeatures.css';

const CHALLENGE_TYPES = [
  'Phishing Detection',
  'Password Security',
  'Malware Identification',
  'Social Engineering',
  'Safe Browsing',
];

const initialForm = {
  title: '',
  type: 'Phishing Detection',
  prompt: '',
  question: '',
  options: ['', '', '', ''],
  correctOption: 0,
  points: 10,
  active: true,
};

export default function AdminChallenges() {
  const [challenges, setChallenges] = useState([]);
  const [stats, setStats] = useState({ totalChallenges: 0, totalAttempts: 0, totalCorrect: 0, activeChallenges: 0 });
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [challengeRes, statsRes] = await Promise.all([getAdminChallenges(), getChallengeStats()]);
      setChallenges(challengeRes.data || []);
      setStats(statsRes.data || {});
    } catch (err) {
      toast.error('Unable to load challenge data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleFormChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleOptionChange = (index, value) => {
    setForm((prev) => {
      const options = [...prev.options];
      options[index] = value;
      return { ...prev, options };
    });
  };

  const handleEdit = (challenge) => {
    setEditingId(challenge._id);
    setForm({
      title: challenge.title || '',
      type: challenge.type || 'Phishing Detection',
      prompt: challenge.prompt || '',
      question: challenge.question || '',
      options: challenge.options?.length === 4 ? challenge.options : ['', '', '', ''],
      correctOption: challenge.correctOption ?? 0,
      points: challenge.points || 10,
      active: challenge.active ?? true,
    });
  };

  const handleCancel = () => {
    setEditingId('');
    setForm(initialForm);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title || !form.prompt || !form.question || form.options.some((option) => !option.trim())) {
      return toast.error('Please complete all challenge fields.');
    }

    setSaving(true);
    try {
      if (editingId) {
        await updateChallenge(editingId, form);
        toast.success('Challenge updated successfully.');
      } else {
        await createChallenge(form);
        toast.success('Challenge created successfully.');
      }
      handleCancel();
      await loadData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to save challenge.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this challenge? This action cannot be undone.')) return;
    try {
      await deleteChallenge(id);
      toast.success('Challenge deleted.');
      setChallenges((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      toast.error('Unable to delete challenge.');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-hero">
        <div>
          <h1>Challenge Management</h1>
          <p>Create, edit, and manage daily cyber challenges for students.</p>
        </div>
        <div className="admin-role-badge">🛡️ Admin</div>
      </div>

      <div className="admin-stats-row">
        <div className="admin-stat-card">
          <div className="ast-icon">🎯</div>
          <div className="ast-num">{stats.totalChallenges}</div>
          <div className="ast-label">Challenges Published</div>
        </div>
        <div className="admin-stat-card">
          <div className="ast-icon">📈</div>
          <div className="ast-num">{stats.totalAttempts}</div>
          <div className="ast-label">Total Attempts</div>
        </div>
        <div className="admin-stat-card">
          <div className="ast-icon">✅</div>
          <div className="ast-num">{stats.totalCorrect}</div>
          <div className="ast-label">Correct Attempts</div>
        </div>
        <div className="admin-stat-card">
          <div className="ast-icon">⚡</div>
          <div className="ast-num">{stats.activeChallenges}</div>
          <div className="ast-label">Active Challenges</div>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading challenge management tools...</div>
      ) : (
        <>
          <div className="admin-section">
            <div className="admin-section-title">Create or Edit Challenge</div>
            <form className="question-form" onSubmit={handleSave}>
              <div className="form-grid">
                <label className="field-label">
                  Title
                  <input
                    className="input-block"
                    value={form.title}
                    onChange={(e) => handleFormChange('title', e.target.value)}
                  />
                </label>
                <label className="field-label">
                  Challenge Type
                  <select
                    className="input-block"
                    value={form.type}
                    onChange={(e) => handleFormChange('type', e.target.value)}
                  >
                    {CHALLENGE_TYPES.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </label>
                <label className="field-label">
                  Points
                  <input
                    type="number"
                    className="input-block"
                    value={form.points}
                    min={1}
                    onChange={(e) => handleFormChange('points', Number(e.target.value))}
                  />
                </label>
                <label className="field-label">
                  Active
                  <select
                    className="input-block"
                    value={form.active ? 'true' : 'false'}
                    onChange={(e) => handleFormChange('active', e.target.value === 'true')}
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </label>
              </div>

              <label className="field-label">
                Prompt
                <textarea
                  className="input-block"
                  rows={3}
                  value={form.prompt}
                  onChange={(e) => handleFormChange('prompt', e.target.value)}
                />
              </label>
              <label className="field-label">
                Question
                <textarea
                  className="input-block"
                  rows={3}
                  value={form.question}
                  onChange={(e) => handleFormChange('question', e.target.value)}
                />
              </label>

              <div className="form-grid">
                {form.options.map((option, index) => (
                  <label key={index} className="field-label">
                    Option {index + 1}
                    <input
                      className="input-block"
                      value={option}
                      onChange={(e) => handleOptionChange(index, e.target.value)}
                    />
                  </label>
                ))}
              </div>

              <label className="field-label">
                Correct Option
                <select
                  className="input-block"
                  value={form.correctOption}
                  onChange={(e) => handleFormChange('correctOption', Number(e.target.value))}
                >
                  {form.options.map((option, index) => (
                    <option key={index} value={index}>{`Option ${index + 1}`}</option>
                  ))}
                </select>
              </label>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingId ? 'Update Challenge' : 'Create Challenge'}
                </button>
                {editingId && (
                  <button type="button" className="btn-secondary" onClick={handleCancel}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="admin-section">
            <div className="admin-section-title">Challenges</div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Points</th>
                    <th>Status</th>
                    <th>Published</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {challenges.length === 0 ? (
                    <tr>
                      <td colSpan="6">No challenges have been created yet.</td>
                    </tr>
                  ) : (
                    challenges.map((challenge) => (
                      <tr key={challenge._id}>
                        <td className="student-name">{challenge.title}</td>
                        <td>{challenge.type}</td>
                        <td>{challenge.points}</td>
                        <td>
                          <span className="admin-pill">{challenge.active ? 'Active' : 'Inactive'}</span>
                        </td>
                        <td>{new Date(challenge.publishedAt).toLocaleDateString()}</td>
                        <td>
                          <button className="btn-sm" onClick={() => handleEdit(challenge)}>
                            Edit
                          </button>
                          <button className="btn-remove" onClick={() => handleDelete(challenge._id)}>
                            ×
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
