import { useEffect, useState } from 'react';
import { getStudentBadges } from '../services/api';
import '../styles/CyberFeatures.css';

export default function Badges() {
  const [badges, setBadges] = useState([]);
  const [summary, setSummary] = useState({ earnedCount: 0, challengePoints: 0, challengeStreak: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getStudentBadges()
      .then(({ data }) => {
        setBadges(data.badges || []);
        setSummary({
          earnedCount: data.earnedCount || 0,
          challengePoints: data.challengePoints || 0,
          challengeStreak: data.challengeStreak || 0,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const earnedBadges = badges.filter((badge) => badge.earned);
  const lockedBadges = badges.filter((badge) => !badge.earned);

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-subtitle">Security Badges</p>
          <h1>Track your earned cybersecurity achievements</h1>
          <p className="page-description">View badges you’ve unlocked and the next milestones you can earn.</p>
        </div>
      </div>

      <div className="card-grid">
        <div className="feature-card">
          <div className="feature-card-title">Badges Earned</div>
          <div className="feature-card-body feature-metric-card">
            <span>{summary.earnedCount}</span>
          </div>
        </div>
        <div className="feature-card">
          <div className="feature-card-title">Latest Badge</div>
          <div className="feature-card-body feature-metric-card">
            <span>{earnedBadges.length ? earnedBadges[0].name : 'None yet'}</span>
          </div>
        </div>
        <div className="feature-card">
          <div className="feature-card-title">Next Badge Progress</div>
          <div className="feature-card-body feature-metric-card">
            <span>{lockedBadges.length} remaining</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading badges...</div>
      ) : (
        <div className="section-block">
          <div className="section-headline">
            <h2>Earned Badges</h2>
            <p>Badges you’ve unlocked for completing challenges and improving your cybersecurity awareness.</p>
          </div>
          <div className="badge-grid">
            {earnedBadges.length === 0 ? (
              <div className="empty-state">No badges earned yet. Complete more challenges to unlock badges.</div>
            ) : (
              earnedBadges.map((badge) => (
                <div key={badge.slug} className="badge-card badge-card-earned">
                  <div className="badge-title">{badge.name}</div>
                  <div className="badge-category">{badge.category}</div>
                  <p>{badge.description}</p>
                  <span className="badge-status">Earned</span>
                </div>
              ))
            )}
          </div>

          <div className="section-headline" style={{ marginTop: '2rem' }}>
            <h2>Locked Badges</h2>
            <p>Work toward these badges by improving your assessment score and challenge streak.</p>
          </div>
          <div className="badge-grid">
            {lockedBadges.length === 0 ? (
              <div className="empty-state">You have earned every badge available. Great work!</div>
            ) : (
              lockedBadges.map((badge) => (
                <div key={badge.slug} className="badge-card badge-card-locked">
                  <div className="badge-title">{badge.name}</div>
                  <div className="badge-category">{badge.category}</div>
                  <p>{badge.description}</p>
                  <span className="badge-status badge-status-locked">Locked</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
