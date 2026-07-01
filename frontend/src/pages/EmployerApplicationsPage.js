import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { applicationService, jobService } from '../services/api';
import './EmployerApplicationsPage.css';

const STATUSES = ['pending','reviewing','shortlisted','interview','offered','hired','rejected'];
const STATUS_COLORS = { pending:'muted', reviewing:'warning', shortlisted:'primary', interview:'primary', offered:'success', hired:'success', rejected:'error', withdrawn:'muted' };
const STATUS_LABELS = { pending:'Pending', reviewing:'Reviewing', shortlisted:'Shortlisted', interview:'Interview', offered:'Offered', hired:'Hired', rejected:'Rejected', withdrawn:'Withdrawn' };

export default function EmployerApplicationsPage() {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [notesDraft, setNotesDraft] = useState({});

  useEffect(() => {
    Promise.all([
      jobService.detail(id),
      applicationService.forJob(id),
    ]).then(([jobRes, appsRes]) => {
      setJob(jobRes.data);
      setApplications(Array.isArray(appsRes.data) ? appsRes.data : appsRes.data.results || []);
    }).finally(() => setLoading(false));
  }, [id]);

  const updateStatus = async (appId, status) => {
    setUpdating(appId);
    try {
      await applicationService.updateStatus(appId, { status });
      setApplications((prev) => prev.map((a) => a.id === appId ? { ...a, status } : a));
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(null);
    }
  };

  const saveNotes = async (appId) => {
    const notes = notesDraft[appId];
    if (notes === undefined) return;
    await applicationService.updateStatus(appId, { employer_notes: notes });
    setApplications((prev) => prev.map((a) => a.id === appId ? { ...a, employer_notes: notes } : a));
    setNotesDraft((prev) => { const n = {...prev}; delete n[appId]; return n; });
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="emp-apps-page">
      <div className="container">
        <div className="emp-apps-header">
          <div>
            <Link to="/employer/dashboard" className="back-link">← Dashboard</Link>
            <h1 className="emp-apps-title">{job?.title}</h1>
            <p className="emp-apps-meta">{applications.length} applicant{applications.length !== 1 ? 's' : ''} · {job?.location}</p>
          </div>
          <Link to={`/employer/jobs/${id}/edit`} className="btn btn-outline btn-sm">Edit Job</Link>
        </div>

        {applications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No applications yet</h3>
            <p>Share your job posting to attract candidates.</p>
          </div>
        ) : (
          <div className="applicants-list">
            {applications.map((app) => (
              <div key={app.id} className="applicant-card card">
                <div className="applicant-top">
                  <div className="applicant-avatar">
                    {app.applicant?.username?.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="applicant-info">
                    <div className="applicant-name">{app.applicant?.username}</div>
                    <div className="applicant-email">{app.applicant?.email}</div>
                    <div className="applicant-meta">
                      {app.applicant?.experience_years > 0 && (
                        <span>{app.applicant.experience_years}y experience</span>
                      )}
                      {app.applicant?.location && <span>📍 {app.applicant.location}</span>}
                      <span>Applied {new Date(app.applied_at).toLocaleDateString()}</span>
                    </div>
                    {app.applicant?.skills && (
                      <div className="applicant-skills">
                        {app.applicant.skills.split(',').slice(0,5).map((s, i) => (
                          <span key={i} className="skill-tag">{s.trim()}</span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="applicant-actions">
                    <span className={`badge badge-${STATUS_COLORS[app.status]}`}>{STATUS_LABELS[app.status]}</span>
                    <select
                      className="status-select"
                      value={app.status}
                      onChange={(e) => updateStatus(app.id, e.target.value)}
                      disabled={updating === app.id}
                    >
                      {STATUSES.map((s) => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                    </select>
                    {app.resume && (
                      <a href={app.resume} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
                        Resume ↗
                      </a>
                    )}
                    {app.applicant?.linkedin && (
                      <a href={app.applicant.linkedin} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">LinkedIn ↗</a>
                    )}
                  </div>
                </div>

                {app.cover_letter && (
                  <div className="cover-letter-section">
                    <div className="section-label">Cover Letter</div>
                    <div className="cover-letter-text">{app.cover_letter}</div>
                  </div>
                )}

                <div className="notes-section">
                  <div className="section-label">Internal Notes</div>
                  <textarea
                    className="form-input notes-input"
                    placeholder="Add private notes about this candidate…"
                    defaultValue={app.employer_notes}
                    onChange={(e) => setNotesDraft((prev) => ({ ...prev, [app.id]: e.target.value }))}
                    rows={2}
                  />
                  {notesDraft[app.id] !== undefined && (
                    <button className="btn btn-sm btn-primary" style={{marginTop: 8}} onClick={() => saveNotes(app.id)}>
                      Save Notes
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
