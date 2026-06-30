import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getTodayChallenge, submitChallengeAttempt, getChallengeHistory, getStudentBadges } from '../services/api';
import '../styles/CyberFeatures.css';

export default function Challenge() {
  const [challenge, setChallenge] = useState(null);
  const [selectedOption, setSelectedOption] = useState(null);
  const [history, setHistory] = useState([]);
  const [badgeSummary, setBadgeSummary] = useState({ challengePoints: 0, challengeStreak: 0 });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [resultMessage, setResultMessage] = useState(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      getTodayChallenge().catch(() => ({ data: null })),
      getChallengeHistory().catch(() => ({ data: [] })),
      getStudentBadges().catch(() => ({ data: { challengePoints: 0, challengeStreak: 0 } })),
    ]).then(([challengeRes, historyRes, badgesRes]) => {
      setChallenge(challengeRes.data);
      setHistory(historyRes.data);
      setBadgeSummary(badgesRes.data);
    }).finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!challenge || selectedOption === null) {
      return toast.error('Select an answer before submitting.');
    }

    setSubmitting(true);
    try {
      const { data } = await submitChallengeAttempt({ challengeId: challenge._id, selectedOption });
      toast.success(data.attempt.correct ? 'Correct! Points earned.' : 'Answer recorded. Review the explanation.');
      setResultMessage(data.attempt.correct ? 'Correct answer! Keep your streak alive.' : 'Incorrect. Check the explanation and try to learn from it.');
      setHistory((prev) => [data.attempt, ...prev]);
      setBadgeSummary((prev) => ({ ...prev, challengePoints: data.attempt.pointsEarned ? prev.challengePoints + data.attempt.pointsEarned : prev.challengePoints }));
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to submit challenge answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const correctCount = history.filter((entry) => entry.correct).length;

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-subtitle">Daily Cyber Challenge</p>
          <h1>Stay sharp with a new security exercise</h1>
          <p className="page-description">Complete today’s challenge, track your streak, and earn points toward badges.</p>
        </div>
      </div>

      <div className="card-grid">
        <div className="feature-card">
          <div className="feature-card-title">Current Streak</div>
          <div className="feature-card-body feature-metric-card">
            <span>{badgeSummary.challengeStreak ?? 0}</span>
          </div>
        </div>
        <div className="feature-card">
          <div className="feature-card-title">Challenge Points</div>
          <div className="feature-card-body feature-metric-card">
            <span>{badgeSummary.challengePoints ?? 0}</span>
          </div>
        </div>
        <div className="feature-card">
          <div className="feature-card-title">Challenges Completed</div>
          <div className="feature-card-body feature-metric-card">
            <span>{history.length}</span>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading today’s challenge...</div>
      ) : (
        <div className="section-block">
          <div className="section-headline">
            <h2>Today’s Challenge</h2>
            <p>{challenge ? 'Answer the scenario and see how you score.' : 'No challenge is available right now. Check back later.'}</p>
          </div>

          {challenge ? (
            <div className="feature-card challenge-card">
              <div className="challenge-content">
                <div className="challenge-type">{challenge.type}</div>
                <h3>{challenge.title}</h3>
                <p className="challenge-question">{challenge.question}</p>
                <form className="option-grid" onSubmit={handleSubmit}>
                  {challenge.options.map((option, index) => (
                    <label key={option} className="option-card">
                      <input
                        type="radio"
                        name="challenge-answer"
                        checked={selectedOption === index}
                        onChange={() => setSelectedOption(index)}
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                  <div className="form-actions">
                    <button className="btn-primary" type="submit" disabled={submitting}>
                      {submitting ? 'Submitting...' : 'Submit Answer'}
                    </button>
                  </div>
                </form>
                {resultMessage && <div className="result-banner">{resultMessage}</div>}
                {challenge.explanation && (
                  <div className="challenge-explanation">
                    <h4>Explanation</h4>
                    <p>{challenge.explanation}</p>
                  </div>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}

      <div className="section-block">
        <div className="section-headline">
          <h2>Recent Challenge History</h2>
          <p>Review your past challenge attempts and track correct answers.</p>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Result</th>
                <th>Points</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan="3">No challenge attempts yet.</td>
                </tr>
              ) : (
                history.slice(0, 8).map((item) => (
                  <tr key={item._id || item.attemptedAt}>
                    <td>{item.correct ? 'Correct' : 'Incorrect'}</td>
                    <td>{item.pointsEarned}</td>
                    <td>{new Date(item.attemptedAt).toLocaleDateString()}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
