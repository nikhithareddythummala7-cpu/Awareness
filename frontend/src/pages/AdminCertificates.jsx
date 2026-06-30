import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getAdminCertificates, revokeCertificate, reissueCertificate } from '../services/api';
import '../styles/AdminPanel.css';
import '../styles/CyberFeatures.css';

export default function AdminCertificates() {
  const [certificates, setCertificates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const loadCertificates = async () => {
    setLoading(true);
    try {
      const { data } = await getAdminCertificates();
      setCertificates(data || []);
    } catch (err) {
      toast.error('Unable to load certificates.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCertificates();
  }, []);

  const filteredCertificates = certificates.filter((cert) =>
    cert.certificateId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    cert.user?.email?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleToggle = async (id, action) => {
    if (processing) return;
    setProcessing(true);
    try {
      if (action === 'revoke') {
        await revokeCertificate(id);
        toast.success('Certificate revoked successfully.');
      } else {
        await reissueCertificate(id);
        toast.success('Certificate reissued successfully.');
      }
      await loadCertificates();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to update certificate.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-hero">
        <div>
          <h1>Certificate Management</h1>
          <p>View, search, revoke, and reissue CyberShield certificates.</p>
        </div>
        <div className="admin-role-badge">🎓 Admin</div>
      </div>

      <div className="admin-section">
        <div className="admin-section-title">Search Certificates</div>
        <div className="form-grid">
          <input
            className="input-block"
            type="text"
            placeholder="Search by certificate ID, student name, or email"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading certificates...</div>
      ) : (
        <div className="admin-section">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Certificate ID</th>
                  <th>Student</th>
                  <th>Course</th>
                  <th>Issue Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCertificates.length === 0 ? (
                  <tr>
                    <td colSpan="6">No certificates match your search.</td>
                  </tr>
                ) : (
                  filteredCertificates.map((cert) => (
                    <tr key={cert.certificateId}>
                      <td>{cert.certificateId}</td>
                      <td>
                        <div className="student-name">{cert.user?.name || 'Unknown'}</div>
                        <div className="student-email">{cert.user?.email || '—'}</div>
                      </td>
                      <td>{cert.course || 'Cybersecurity Fundamentals'}</td>
                      <td>{new Date(cert.issuedAt).toLocaleDateString()}</td>
                      <td>
                        <span className="admin-pill">{cert.status}</span>
                      </td>
                      <td>
                        <button className="btn-sm" onClick={() => handleToggle(cert.certificateId, 'reissue')}>
                          Reissue
                        </button>
                        <button className="btn-remove" onClick={() => handleToggle(cert.certificateId, 'revoke')}>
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
      )}
    </div>
  );
}
