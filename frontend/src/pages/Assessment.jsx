import { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { getAssessmentStatus, submitAssessment } from '../services/api';
import '../styles/CyberFeatures.css';

const QUESTIONS = [
  {
    questionText: 'Do you use Two-Factor Authentication (2FA) on your important accounts?',
    options: ['Always', 'Sometimes', 'Rarely', 'Never'],
  },
  {
    questionText: 'Do you reuse passwords across multiple websites?',
    options: ['Never', 'Sometimes', 'Often', 'Always'],
  },
  {
    questionText: 'Do you verify the sender and link destination before clicking in emails?',
    options: ['Always', 'Often', 'Sometimes', 'Never'],
  },
  {
    questionText: 'Do you keep your operating system and apps updated regularly?',
    options: ['Yes, always', 'Only when prompted', 'Rarely', 'Never'],
  },
  {
    questionText: 'Do you use public Wi-Fi for sensitive transactions like banking or email?',
    options: ['Never', 'Only with VPN', 'Sometimes', 'Often'],
  },
  {
    questionText: 'Do you use a password manager to store unique credentials?',
    options: ['Yes, for most accounts', 'Only for critical accounts', 'No, but I should', 'No, never'],
  },
  {
    questionText: 'Can you recognize a phishing email by checking the sender and content carefully?',
    options: ['Yes, usually', 'Sometimes', 'Rarely', 'No'],
  },
  {
    questionText: 'Do you avoid downloading attachments from unknown emails?',
    options: ['Always', 'Most of the time', 'Sometimes', 'Never'],
  },
  {
    questionText: 'Do you verify website URLs before entering login details?',
    options: ['Always', 'Sometimes', 'Only if it looks suspicious', 'Never'],
  },
  {
    questionText: 'Do you use strong passwords with at least 12 characters or a password manager?',
    options: ['Yes, consistently', 'Often', 'Rarely', 'No'],
  },
];

const RISK_BADGES = {
  High: '🔴 High Risk',
  Medium: '🟡 Medium Risk',
  Low: '🟢 Low Risk',
};

export default function Assessment() {
  const [selectedAnswers, setSelectedAnswers] = useState(Array(QUESTIONS.length).fill(null));
  const [submittedResult, setSubmittedResult] = useState(null);
  const [existingAssessment, setExistingAssessment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    getAssessmentStatus()
      .then(({ data }) => {
        setExistingAssessment(data);
      })
      .catch(() => {
        setExistingAssessment(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleAnswer = (index, value) => {
    const updated = [...selectedAnswers];
    updated[index] = value;
    setSelectedAnswers(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selectedAnswers.some((answer) => answer === null)) {
      return toast.error('Please answer every question before submitting.');
    }

    setSubmitting(true);
    try {
      const payload = { answers: selectedAnswers.map((selectedAnswer) => ({ selectedAnswer })) };
      const { data } = await submitAssessment(payload);
      setSubmittedResult(data);
      toast.success('Assessment submitted successfully.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Unable to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const result = submittedResult || existingAssessment;
  const riskText = result?.riskLevel ? RISK_BADGES[result.riskLevel] : 'Not completed yet';

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="page-subtitle">Cyber Risk Assessment</p>
          <h1>Measure your security posture</h1>
          <p className="page-description">Answer each security behavior question to receive an overall risk score, recommendations, and targeted learning modules.</p>
        </div>
      </div>

      <div className="card-grid">
        <div className="feature-card feature-card-large">
          <div className="feature-card-title">Assessment Snapshot</div>
          <div className="feature-card-body">
            <div className="assessment-metric">
              <span>Risk Level</span>
              <strong>{riskText}</strong>
            </div>
            <div className="assessment-metric">
              <span>Score</span>
              <strong>{result?.riskScore ?? '--'}</strong>
            </div>
            <div className="assessment-metric">
              <span>Recommended Modules</span>
              <strong>{result?.suggestedModules?.join(', ') || 'Complete the assessment'}</strong>
            </div>
          </div>
        </div>

        <div className="feature-card feature-card-large">
          <div className="feature-card-title">Your Security Recommendations</div>
          <div className="feature-card-body">
            {result?.recommendations?.length > 0 ? (
              <ul className="recommendation-list">
                {result.recommendations.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="feature-card-description">Complete the assessment to receive personalized guidance.</p>
            )}
          </div>
        </div>
      </div>

      <div className="section-block">
        <div className="section-headline">
          <h2>Assessment Questions</h2>
          <p>Answer honestly so CyberShield can suggest the correct learning path.</p>
        </div>

        <form className="question-form" onSubmit={handleSubmit}>
          {QUESTIONS.map((question, index) => (
            <div key={index} className="question-card">
              <div className="question-header">
                <span className="question-index">Question {index + 1}</span>
                <p className="question-text">{question.questionText}</p>
              </div>
              <div className="option-grid">
                {question.options.map((option, optionIndex) => (
                  <label key={optionIndex} className="option-card">
                    <input
                      type="radio"
                      name={`question-${index}`}
                      checked={selectedAnswers[index] === optionIndex}
                      onChange={() => handleAnswer(index, optionIndex)}
                    />
                    <span>{option}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Assessment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
