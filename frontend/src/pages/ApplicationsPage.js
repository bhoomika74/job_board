import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { applicationService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './ApplicationsPage.css';

const STATUS_CONFIG = {
  pending:     { color: 'muted',   label: 'Pending',          icon: '⏳' },
  reviewing:   { color: 'warning', label: 'Under Review',     icon: '🔍' },
  shortlisted: { color: 'primary', label: 'Shortlisted',      icon: '⭐' },
  interview:   { color: 'primary', label: 'Interview',        icon: '📅' },
  offered:     { color: 'success', label: 'Offer Extended',   icon: '🎉' },
  hired:       { color: 'success', label: 'Hired!',           icon: '✅' },
  rejected:    { color: 'error',   label: 'Not Selected',     icon: '✕' },
  withdrawn:   { color: 'muted',   label: 'Withdrawn',        icon: '↩' },
};

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    applicationService.list()
      .then(({ data }) => setApplications(Array.isArray(data) ? data : data.results || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? applications : applications.filter((a) => a.status === filter);

  return (
    <div className="applications-page">
      <div className="container">
        <div className="apps-header">
          <h1 className="apps-title">My Applications</h1>
          <p className="apps-subtitle">{applications.length} application{applications.length !== 1 ? 's' : ''} total</p>
        </div>

        <div className="status-tabs">
          {['all', 'pending', 'reviewing', 'shortlisted', 'interview', 'offered', 'rejected'].map((s) => (
            <button key={s} className={`status-tab ${filter === s ? 'active' : ''}`}
              onClick={() => setFilter(s)}>
              {s === 'all' ? 'All' : STATUS_CONFIG[s]?.label || s}
              {s === 'all'
                ? ` (${applications.length})`
                : ` (${applications.filter((a) => a.status === s).length})`}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📬</div>
            <h3>{filter === 'all' ? "You haven't applied to any jobs yet" : `No ${STATUS_CONFIG[filter]?.label || filter} applications`}</h3>
            {filter === 'all' && <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>}
          </div>
        ) : (
          <div className="apps-list">
            {filtered.map((app) => {
              const cfg = STATUS_CONFIG[app.status] || STATUS_CONFIG.pending;
              return (
                <div key={app.id} className="app-card card">
                  <div className="app-card-left">
                    <div className="app-job-name">
                      <Link to={`/jobs/${app.job_id}`} className="app-job-link">{app.job_title}</Link>
                    </div>
                    <div className="app-company">{app.job_company}</div>
                    <div className="app-dates">
                      Applied {new Date(app.applied_at).toLocaleDateString()}
                      {app.updated_at !== app.applied_at && (
                        <span> · Updated {new Date(app.updated_at).toLocaleDateString()}</span>
                      )}
                    </div>
                    {app.employer_notes && (
                      <div className="employer-note">💬 {app.employer_notes}</div>
                    )}
                  </div>
                  <div className="app-card-right">
                    <span className={`status-pill badge badge-${cfg.color}`}>
                      {cfg.icon} {cfg.label}
                    </span>
                    {app.cover_letter && (
                      <div className="cover-preview">"{app.cover_letter.slice(0, 80)}…"</div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
