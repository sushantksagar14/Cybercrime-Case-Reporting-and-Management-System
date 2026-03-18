import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const STATUS_COLORS = {
  Pending: 'status-pending',
  Investigating: 'status-investigating',
  Resolved: 'status-resolved',
};

export default function Dashboard() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const { data } = await api.get('/reports/my');
      setReports(data);
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusCounts = {
    total: reports.length,
    pending: reports.filter((r) => r.status === 'Pending').length,
    investigating: reports.filter((r) => r.status === 'Investigating').length,
    resolved: reports.filter((r) => r.status === 'Resolved').length,
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-screen">
          <div className="spinner large"></div>
          <p>Loading your reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>📊 My Dashboard</h1>
          <p>Track your submitted cybercrime reports</p>
        </div>
        <Link to="/submit-report" className="btn btn-primary">
          + New Report
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <span className="stat-number">{statusCounts.total}</span>
          <span className="stat-label">Total Reports</span>
        </div>
        <div className="stat-card stat-pending">
          <span className="stat-number">{statusCounts.pending}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="stat-card stat-investigating">
          <span className="stat-number">{statusCounts.investigating}</span>
          <span className="stat-label">Investigating</span>
        </div>
        <div className="stat-card stat-resolved">
          <span className="stat-number">{statusCounts.resolved}</span>
          <span className="stat-label">Resolved</span>
        </div>
      </div>

      {/* Reports Table */}
      {reports.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No Reports Yet</h3>
          <p>You haven&apos;t submitted any reports. Click the button above to file your first report.</p>
        </div>
      ) : (
        <div className="card table-card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Crime Type</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report._id}>
                  <td className="td-title">{report.title}</td>
                  <td><span className="crime-badge">{report.crimeType}</span></td>
                  <td>
                    <span className={`status-badge ${STATUS_COLORS[report.status]}`}>
                      {report.status}
                    </span>
                  </td>
                  <td>{new Date(report.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() => setSelected(selected === report._id ? null : report._id)}
                    >
                      {selected === report._id ? 'Close' : 'Details'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <ReportDetail
          report={reports.find((r) => r._id === selected)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}

function ReportDetail({ report, onClose }) {
  if (!report) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{report.title}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="detail-row">
            <strong>Crime Type:</strong>
            <span className="crime-badge">{report.crimeType}</span>
          </div>
          <div className="detail-row">
            <strong>Status:</strong>
            <span className={`status-badge ${STATUS_COLORS[report.status]}`}>{report.status}</span>
          </div>
          <div className="detail-row">
            <strong>Submitted:</strong>
            <span>{new Date(report.createdAt).toLocaleString()}</span>
          </div>
          <div className="detail-section">
            <strong>Description:</strong>
            <p>{report.description}</p>
          </div>
          {report.evidenceFiles && report.evidenceFiles.length > 0 && (
            <div className="detail-section">
              <strong>Evidence Files:</strong>
              <div className="evidence-list">
                {report.evidenceFiles.map((file, i) => (
                  <a
                    key={i}
                    href={`http://localhost:5000/uploads/${file.filename}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="evidence-link"
                  >
                    {file.mimetype?.startsWith('image/') ? '🖼️' : '📄'} {file.originalName}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
