import { useState, useEffect } from 'react';
import api from '../services/api';

const STATUS_COLORS = {
  Pending: 'status-pending',
  Investigating: 'status-investigating',
  Resolved: 'status-resolved',
};

export default function AdminPanel() {
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({ status: '', crimeType: '', search: '' });
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchData();
  }, [filter.status, filter.crimeType]);

  const fetchData = async () => {
    try {
      const params = {};
      if (filter.status) params.status = filter.status;
      if (filter.crimeType) params.crimeType = filter.crimeType;
      if (filter.search) params.search = filter.search;

      const [reportsRes, statsRes] = await Promise.all([
        api.get('/admin/reports', { params }),
        api.get('/admin/stats'),
      ]);
      setReports(reportsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error('Admin fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleStatusUpdate = async (reportId, newStatus) => {
    try {
      const { data } = await api.put(`/admin/reports/${reportId}`, { status: newStatus });
      setReports((prev) => prev.map((r) => (r._id === reportId ? data : r)));
      // Refresh stats
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);
    } catch (err) {
      console.error('Status update error:', err);
    }
  };

  const handleDelete = async (reportId) => {
    if (!window.confirm('Are you sure you want to delete this report? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/reports/${reportId}`);
      setReports((prev) => prev.filter((r) => r._id !== reportId));
      const statsRes = await api.get('/admin/stats');
      setStats(statsRes.data);
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-screen">
          <div className="spinner large"></div>
          <p>Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>⚙️ Admin Panel</h1>
          <p>Manage all cybercrime reports and view analytics</p>
        </div>
      </div>

      {/* Analytics Cards */}
      {stats && (
        <div className="stats-grid">
          <div className="stat-card">
            <span className="stat-number">{stats.totalReports}</span>
            <span className="stat-label">Total Reports</span>
          </div>
          <div className="stat-card stat-pending">
            <span className="stat-number">{stats.statusCounts?.Pending || 0}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-card stat-investigating">
            <span className="stat-number">{stats.statusCounts?.Investigating || 0}</span>
            <span className="stat-label">Investigating</span>
          </div>
          <div className="stat-card stat-resolved">
            <span className="stat-number">{stats.statusCounts?.Resolved || 0}</span>
            <span className="stat-label">Resolved</span>
          </div>
          <div className="stat-card stat-users">
            <span className="stat-number">{stats.totalUsers}</span>
            <span className="stat-label">Registered Users</span>
          </div>
        </div>
      )}

      {/* Crime Type Breakdown */}
      {stats && stats.crimeTypeCounts && Object.keys(stats.crimeTypeCounts).length > 0 && (
        <div className="card analytics-card">
          <h3>📈 Reports by Crime Type</h3>
          <div className="chart-bars">
            {Object.entries(stats.crimeTypeCounts).map(([type, count]) => (
              <div key={type} className="chart-bar-row">
                <span className="chart-label">{type}</span>
                <div className="chart-bar-track">
                  <div
                    className="chart-bar-fill"
                    style={{ width: `${(count / stats.totalReports) * 100}%` }}
                  ></div>
                </div>
                <span className="chart-count">{count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="card filter-card">
        <form className="filter-row" onSubmit={handleSearch}>
          <select
            value={filter.status}
            onChange={(e) => setFilter((f) => ({ ...f, status: e.target.value }))}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>
          <select
            value={filter.crimeType}
            onChange={(e) => setFilter((f) => ({ ...f, crimeType: e.target.value }))}
          >
            <option value="">All Crime Types</option>
            <option value="Phishing">Phishing</option>
            <option value="Identity Theft">Identity Theft</option>
            <option value="Ransomware">Ransomware</option>
            <option value="Fraud">Fraud</option>
            <option value="Hacking">Hacking</option>
            <option value="Cyberbullying">Cyberbullying</option>
            <option value="Other">Other</option>
          </select>
          <input
            type="text"
            placeholder="Search reports..."
            value={filter.search}
            onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))}
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </div>

      {/* Reports Table */}
      <div className="card table-card">
        {reports.length === 0 ? (
          <div className="empty-state">
            <h3>No reports found</h3>
            <p>Adjust your filters or wait for new reports.</p>
          </div>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Reporter</th>
                <th>Crime Type</th>
                <th>Status</th>
                <th>Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reports.map((report) => (
                <tr key={report._id}>
                  <td className="td-title">{report.title}</td>
                  <td>{report.user?.name || 'Unknown'}<br /><small>{report.user?.email}</small></td>
                  <td><span className="crime-badge">{report.crimeType}</span></td>
                  <td>
                    <select
                      className={`status-select ${STATUS_COLORS[report.status]}`}
                      value={report.status}
                      onChange={(e) => handleStatusUpdate(report._id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="Investigating">Investigating</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>
                  <td>{new Date(report.createdAt).toLocaleDateString()}</td>
                  <td className="action-cell">
                    <button
                      className="btn btn-sm btn-outline"
                      onClick={() => setSelected(selected === report._id ? null : report._id)}
                    >
                      View
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      onClick={() => handleDelete(report._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      {selected && (
        <AdminReportDetail
          report={reports.find((r) => r._id === selected)}
          onClose={() => setSelected(null)}
          onStatusUpdate={handleStatusUpdate}
        />
      )}
    </div>
  );
}

function AdminReportDetail({ report, onClose, onStatusUpdate }) {
  if (!report) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{report.title}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="detail-grid">
            <div className="detail-row">
              <strong>Reporter:</strong>
              <span>{report.user?.name} ({report.user?.email})</span>
            </div>
            <div className="detail-row">
              <strong>Crime Type:</strong>
              <span className="crime-badge">{report.crimeType}</span>
            </div>
            <div className="detail-row">
              <strong>Status:</strong>
              <select
                className={`status-select ${STATUS_COLORS[report.status]}`}
                value={report.status}
                onChange={(e) => onStatusUpdate(report._id, e.target.value)}
              >
                <option value="Pending">Pending</option>
                <option value="Investigating">Investigating</option>
                <option value="Resolved">Resolved</option>
              </select>
            </div>
            <div className="detail-row">
              <strong>Submitted:</strong>
              <span>{new Date(report.createdAt).toLocaleString()}</span>
            </div>
          </div>
          <div className="detail-section">
            <strong>Description:</strong>
            <p>{report.description}</p>
          </div>
          {report.evidenceFiles && report.evidenceFiles.length > 0 && (
            <div className="detail-section">
              <strong>Evidence Files ({report.evidenceFiles.length}):</strong>
              <div className="evidence-grid">
                {report.evidenceFiles.map((file, i) => (
                  <a
                    key={i}
                    href={`http://localhost:5000/uploads/${file.filename}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="evidence-card"
                  >
                    {file.mimetype?.startsWith('image/') ? (
                      <img
                        src={`http://localhost:5000/uploads/${file.filename}`}
                        alt={file.originalName}
                        className="evidence-thumb"
                      />
                    ) : (
                      <div className="evidence-pdf-icon">📄</div>
                    )}
                    <span className="evidence-name">{file.originalName}</span>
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
