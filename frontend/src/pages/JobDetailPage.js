import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { jobService, applicationService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './JobDetailPage.css';

const STATUS_COLORS = { open: 'success', closed: 'error', draft: 'muted' };
const TYPE_LABELS = { full_time:'Full Time', part_time:'Part Time', contract:'Contract', remote:'Remote', internship:'Internship', freelance:'Freelance' };
const EXP_LABELS = { entry:'Entry Level', mid:'Mid Level', senior:'Senior Level', lead:'Lead / Principal', executive:'Executive' };

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [applied, setApplied] = useState(false);
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    jobService.detail(id)
      .then(({ data }) => {
        setJob(data);
        setApplied(data.has_applied);
      })
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleApply = async (e) => {
    e.preventDefault();
    setError(''); setApplying(true);
    const form = new FormData();
    form.append('job', id);
    form.append('cover_letter', coverLetter);
    if (resumeFile) form.append('resume', resumeFile);
    try {
      await applicationService.apply(form);
      setApplied(true);
      setSuccess('Application submitted! Good luck!');
      setShowApplyForm(false);
    } catch (err) {
      setError(err.response?.data?.non_field_errors?.[0] || 'Failed to submit application.');
    } finally {
      setApplying(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this job posting?')) return;
    await jobService.delete(id);
    navigate('/employer/dashboard');
  };

  if (loading) return <div className="page-loader"><div className="spinner" /></div>;
  if (!job) return null;

  const isOwner = user?.id === job.employer?.id;
  const canApply = user?.role === 'seeker' && job.status === 'open';

  return (
    <div className="job-detail-page">
      <div className="container">
        <div className="job-detail-layout">
          {/* Main Content */}
          <main className="job-detail-main">
            <div className="card job-header-card">
              <div className="job-header">
                <div className="company-logo-lg">
                  {job.employer?.company_logo ? (
                    <img src={job.employer.company_logo} alt={job.company_name} />
                  ) : (
                    <div className="company-placeholder-lg">
                      {job.company_name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="job-header-info">
                  <div className="job-company">{job.company_name}</div>
                  <h1 className="job-title-lg">{job.title}</h1>
                  <div className="job-badges">
                    <span className={`badge badge-${STATUS_COLORS[job.status]}`}>
                      {job.status}
                    </span>
                    <span className="badge badge-primary">{TYPE_LABELS[job.job_type]}</span>
                    {job.is_remote && <span className="badge badge-success">Remote OK</span>}
                    <span className="badge badge-muted">📍 {job.location}</span>
                  </div>
                </div>
              </div>

              <div className="job-quick-facts">
                <div className="quick-fact">
                  <div className="fact-label">Experience</div>
                  <div className="fact-value">{EXP_LABELS[job.experience_level]}</div>
                </div>
                <div className="quick-fact">
                  <div className="fact-label">Salary</div>
                  <div className="fact-value salary-value">{job.salary_display}</div>
                </div>
                <div className="quick-fact">
                  <div className="fact-label">Applicants</div>
                  <div className="fact-value">{job.applications_count}</div>
                </div>
                {job.application_deadline && (
                  <div className="quick-fact">
                    <div className="fact-label">Deadline</div>
                    <div className="fact-value">{new Date(job.application_deadline).toLocaleDateString()}</div>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="card detail-section">
              <h2 className="detail-heading">About this role</h2>
              <div className="detail-text" dangerouslySetInnerHTML={{ __html: job.description.replace(/\n/g, '<br/>') }} />
            </div>

            {job.responsibilities && (
              <div className="card detail-section">
                <h2 className="detail-heading">Responsibilities</h2>
                <div className="detail-text" dangerouslySetInnerHTML={{ __html: job.responsibilities.replace(/\n/g, '<br/>') }} />
              </div>
            )}

            {job.requirements && (
              <div className="card detail-section">
                <h2 className="detail-heading">Requirements</h2>
                <div className="detail-text" dangerouslySetInnerHTML={{ __html: job.requirements.replace(/\n/g, '<br/>') }} />
              </div>
            )}

            {job.skills_required && (
              <div className="card detail-section">
                <h2 className="detail-heading">Skills</h2>
                <div className="skills-cloud">
                  {job.skills_required.split(',').map((s, i) => (
                    <span key={i} className="skill-tag-lg">{s.trim()}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Apply Form */}
            {showApplyForm && (
              <div className="card apply-form-card">
                <h2 className="detail-heading">Submit your application</h2>
                {error && <div className="alert alert-error">{error}</div>}
                <form onSubmit={handleApply}>
                  <div className="form-group">
                    <label className="form-label">Cover Letter</label>
                    <textarea
                      className="form-input"
                      rows={6}
                      placeholder="Tell the employer why you're a great fit for this role…"
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Resume (optional)</label>
                    <input
                      type="file"
                      className="form-input"
                      accept=".pdf,.doc,.docx"
                      onChange={(e) => setResumeFile(e.target.files[0])}
                    />
                  </div>
                  <div className="form-actions">
                    <button type="submit" className="btn btn-primary" disabled={applying}>
                      {applying ? <><span className="spinner" /> Submitting…</> : 'Submit Application'}
                    </button>
                    <button type="button" className="btn btn-outline" onClick={() => setShowApplyForm(false)}>
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </main>

          {/* Sidebar */}
          <aside className="job-detail-sidebar">
            <div className="card apply-card">
              {success && <div className="alert alert-success">{success}</div>}
              {isOwner ? (
                <>
                  <div className="sidebar-label">You posted this job</div>
                  <Link to={`/employer/jobs/${id}/edit`} className="btn btn-primary" style={{ display: 'block', textAlign: 'center', marginBottom: 8 }}>Edit Job</Link>
                  <Link to={`/employer/jobs/${id}/applications`} className="btn btn-outline" style={{ display: 'block', textAlign: 'center', marginBottom: 8 }}>
                    View Applications ({job.applications_count})
                  </Link>
                  <button className="btn btn-danger btn-sm" style={{ width: '100%' }} onClick={handleDelete}>Delete Job</button>
                </>
              ) : applied ? (
                <>
                  <div className="applied-badge">✓ Application Submitted</div>
                  <Link to="/seeker/applications" className="btn btn-outline" style={{ display: 'block', textAlign: 'center', marginTop: 12 }}>
                    Track Applications
                  </Link>
                </>
              ) : canApply ? (
                <button className="btn btn-primary" style={{ width: '100%' }} onClick={() => setShowApplyForm(true)}>
                  Apply Now
                </button>
              ) : !user ? (
                <>
                  <p className="sidebar-label">Sign in to apply</p>
                  <Link to="/login" className="btn btn-primary" style={{ display: 'block', textAlign: 'center' }}>Sign In</Link>
                </>
              ) : null}
            </div>

            <div className="card company-card">
              <h3 className="company-card-title">About the company</h3>
              <div className="company-name-lg">{job.company_name}</div>
              {job.employer?.bio && <p className="company-desc">{job.employer.bio}</p>}
              {job.employer?.website && (
                <a href={job.employer.website} target="_blank" rel="noopener noreferrer" className="company-link">
                  Visit website →
                </a>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
