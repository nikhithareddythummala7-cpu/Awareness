import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getAdminBadges, createBadge, updateBadge, deleteBadge, getBadgeAnalytics } from '../services/api';
import '../styles/AdminPanel.css';
import '../styles/CyberFeatures.css';

const initialForm = {
  slug: '',
  name: '',
  description: '',
  category: 'General',
  ruleKey: '',
  active: true,
};

export default function AdminBadges() {
  const [badges, setBadges] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingSlug, setEditingSlug] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [badgeRes, analyticsRes] = await Promise.all([getAdminBadges(), getBadgeAnalytics()]);
      setBadges(badgeRes.data || []);
      setAnalytics(analyticsRes.data?.badgeStats || []);
    } catch (err) {
      toast.error('Unable to load badges.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const countBySlug = analytics.reduce((acc, item) => ({ ...acc, [item.slug]: item.count }), {});

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleEdit = (badge) => {
    setForm({
      slug: badge.slug,
      name: badge.name,
      description: badge.description,
      category: badge.category,
      ruleKey: badge.ruleKey,
      active: badge.active,
    });
    setEditingSlug(badge.slug);
  };

  const handleCancel = () => {
    setEditingSlug('');
    setForm(initialForm);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.slug || !form.name || !form.description || !form.ruleKey) {
      return toast.error('Please fill in all badge fields.');
    }

    setSaving(true);
    try {
      if (editingSlug) {
        await updateBadge(editingSlug, form);
        toast.success('Badge updated successfully.');
      } else {
        await createBadge(form);
        toast.success('Badge created successfully.');
      }
      handleCancel();
      await loadData();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to save badge.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (slug) => {
    if (!window.confirm('Delete this badge? This cannot be undone.')) return;
    try {
      await deleteBadge(slug);
      toast.success('Badge deleted successfully.');
      setBadges((prev) => prev.filter((badge) => badge.slug !== slug));
    } catch (err) {
      toast.error('Unable to delete badge.');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-hero">
        <div>
          <h1>Badge Management</h1>
          <p>Build and manage security badges that reward student progress.</p>
        </div>
        <div className="admin-role-badge">🏅 Admin</div>
      </div>

      {loading ? (
        <div className="loading">Loading badge management tools...</div>
      ) : (
        <>
          <div className="admin-section">
            <div className="admin-section-title">Create or Update Badge</div>
            <form className="question-form" onSubmit={handleSave}>
              <div className="form-grid">
                <label className="field-label">
                  Badge Slug
                  <input
                    className="input-block"
                    value={form.slug}
                    onChange={(e) => handleChange('slug', e.target.value.toLowerCase().replace(/\s+/g, '-'))}
                    disabled={Boolean(editingSlug)}
                  />
                </label>
                <label className="field-label">
                  Badge Name
                  <input
                    className="input-block"
                    value={form.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                  />
                </label>
              </div>

              <label className="field-label">
                Description
                <textarea
                  rows={3}
                  className="input-block"
                  value={form.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                />
              </label>

              <div className="form-grid">
                <label className="field-label">
                  Category
                  <input
                    className="input-block"
                    value={form.category}
                    onChange={(e) => handleChange('category', e.target.value)}
                  />
                </label>
                <label className="field-label">
                  Rule Key
                  <input
                    className="input-block"
                    value={form.ruleKey}
                    onChange={(e) => handleChange('ruleKey', e.target.value)}
                  />
                </label>
              </div>

              <label className="field-label">
                Status
                <select
                  className="input-block"
                  value={form.active ? 'true' : 'false'}
                  onChange={(e) => handleChange('active', e.target.value === 'true')}
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </label>

              <div className="form-actions">
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : editingSlug ? 'Update Badge' : 'Create Badge'}
                </button>
                {editingSlug && (
                  <button type="button" className="btn-secondary" onClick={handleCancel}>
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="admin-section">
            <div className="admin-section-title">Badge Statistics</div>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Badge Name</th>
                    <th>Requirement</th>
                    <th>Students Earned</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {badges.length === 0 ? (
                    <tr>
                      <td colSpan="5">No badges defined yet.</td>
                    </tr>
                  ) : (
                    badges.map((badge) => (
                      <tr key={badge.slug}>
                        <td className="student-name">{badge.name}</td>
                        <td>{badge.ruleKey}</td>
                        <td>{countBySlug[badge.slug] ?? 0}</td>
                        <td>
                          <span className="admin-pill">{badge.active ? 'Active' : 'Inactive'}</span>
                        </td>
                        <td>
                          <button className="btn-sm" onClick={() => handleEdit(badge)}>Edit</button>
                          <button className="btn-remove" onClick={() => handleDelete(badge.slug)}>×</button>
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
