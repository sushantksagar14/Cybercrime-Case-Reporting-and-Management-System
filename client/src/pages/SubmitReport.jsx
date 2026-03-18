import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const CRIME_TYPES = [
  'Phishing',
  'Identity Theft',
  'Ransomware',
  'Fraud',
  'Hacking',
  'Cyberbullying',
  'Other',
];

export default function SubmitReport() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [crimeType, setCrimeType] = useState('');
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    if (selected.length > 5) {
      setError('Maximum 5 files allowed');
      return;
    }
    setFiles(selected);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!crimeType) {
      setError('Please select a crime type');
      return;
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('crimeType', crimeType);
      files.forEach((file) => formData.append('evidenceFiles', file));

      await api.post('/reports', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setSuccess('Report submitted successfully!');
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>📝 Submit a Report</h1>
        <p>Provide details about the cybercrime incident</p>
      </div>

      <div className="card form-card">
        <form onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <div className="form-group">
            <label htmlFor="report-title">Report Title</label>
            <input
              id="report-title"
              type="text"
              placeholder="Brief title of the incident"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={200}
            />
          </div>

          <div className="form-group">
            <label htmlFor="report-crime-type">Type of Crime</label>
            <select
              id="report-crime-type"
              value={crimeType}
              onChange={(e) => setCrimeType(e.target.value)}
              required
            >
              <option value="">-- Select crime type --</option>
              {CRIME_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="report-description">Description</label>
            <textarea
              id="report-description"
              placeholder="Describe the incident in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              maxLength={5000}
              rows={6}
            />
          </div>

          <div className="form-group">
            <label htmlFor="report-evidence">Evidence Files (Optional)</label>
            <div className="file-upload-area">
              <input
                id="report-evidence"
                type="file"
                multiple
                accept=".jpg,.jpeg,.png,.gif,.pdf"
                onChange={handleFileChange}
              />
              <p className="file-hint">Upload up to 5 files (JPEG, PNG, GIF, PDF — max 10 MB each)</p>
            </div>
            {files.length > 0 && (
              <div className="file-list">
                {files.map((f, i) => (
                  <span key={i} className="file-tag">📎 {f.name}</span>
                ))}
              </div>
            )}
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
            {loading ? <span className="spinner"></span> : '🚀 Submit Report'}
          </button>
        </form>
      </div>
    </div>
  );
}
