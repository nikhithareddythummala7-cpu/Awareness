import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import { verifyCertificate } from '../services/api';
import '../styles/CyberFeatures.css';

export default function VerifyCertificate() {
  const location = useLocation();
  const [certificateId, setCertificateId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const idFromUrl = params.get('id');
    if (idFromUrl) {
      setCertificateId(idFromUrl);
    }
  }, [location.search]);

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!certificateId.trim()) {
      return toast.error('Enter a certificate ID to verify.');
    }

    setLoading(true);
    setResult(null);

    try {
      const { data } = await verifyCertificate(certificateId.trim());
      setResult({ valid: true, data });
      toast.success('Certificate verified successfully.');
    } catch (err) {
      setResult({ valid: false });
      const message = err?.response?.data?.message || 'Certificate not found.';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-subtitle">Certificate Verification</p>
          <h1>Verify any CyberShield certificate</h1>
          <p className="page-description">Enter a certificate ID to check validity and view certificate details.</p>
        </div>
      </div>

      <div className="feature-card feature-card-large">
        <div className="feature-card-body">
          <form className="verify-form" onSubmit={handleVerify}>
            <label className="field-label">Certificate ID</label>
            <input
              type="text"
              value={certificateId}
              onChange={(e) => setCertificateId(e.target.value)}
              className="input-block"
              placeholder="Enter certificate ID"
            />
            <div className="form-actions">
              <button className="btn-primary" type="submit" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify Certificate'}
              </button>
            </div>
          </form>

          {result?.valid && result.data ? (
            <div className="verification-card">
              <div className="verification-status valid">Certificate Valid</div>
              <div className="verification-row">
                <span>Name</span>
                <strong>{result.data.student}</strong>
              </div>
              <div className="verification-row">
                <span>Course</span>
                <strong>{result.data.course || 'Cybersecurity Fundamentals'}</strong>
              </div>
              <div className="verification-row">
                <span>Issue Date</span>
                <strong>{new Date(result.data.issuedDate).toLocaleDateString()}</strong>
              </div>
              <div className="verification-row">
                <span>Certificate ID</span>
                <strong>{result.data.certificateId}</strong>
              </div>
              <div className="verification-row">
                <span>Status</span>
                <strong>{result.data.status}</strong>
              </div>
            </div>
          ) : result?.valid === false ? (
            <div className="verification-card invalid">
              <div className="verification-status invalid">Certificate Not Found</div>
              <p>This certificate ID is invalid, revoked, or does not exist in the CyberShield registry.</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
