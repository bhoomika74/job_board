import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jobService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './EmployerDashboard.css';

const STATUS_COLORS = { open: 'success', closed: 'error', draft: 'muted' };

export default function EmployerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user && user.role !== 'employer') { navigate('/'); return; }
    jobService.myJobs()
      .then(({ data }) => setJobs(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const totalApplicants = jobs.reduce((sum, j) => sum + j.applications_count, 0);
  const openJobs = jobs.filter((j) => j.status === 'open').length;

  return (
    <div className="employer-dashboard">
      <div className="container">
        <div className="dash-header">
          <div>
            <h1 className="dash-title">Dashboard</h1>
            <p className="dash-subtitle">Welcome back, {user?.company_name || user?.username}</p>
          </div>
          <Link to="/employer/post-job" className="btn btn-primary">+ Post a Job</Link>
        </div>

        <div className="dash-stats">
          <div className="stat-card card">
            <div className="stat-num">{jobs.length}</div>
            <div className="stat-name">Total Postings</div>
          </div>
          <div className="stat-card card">
            <div className="stat-num">{openJobs}</div>
            <div className="stat-name">Active Jobs</div>
          </div>
          <div className="stat-card card">
            <div className="stat-num">{totalApplicants}</div>
            <div className="stat-name">Total Applicants</div>
          </div>
        </div>

        <div className="dash-section">
          <h2 className="dash-section-title">Your Job Postings</h2>
          {loading ? (
            <div className="page-loader"><div className="spinner" /></div>
          ) : jobs.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <h3>No jobs posted yet</h3>
              <p>Create your first job posting to start receiving applications.</p>
              <Link to="/employer/post-job" className="btn btn-primary">Post Your First Job</Link>
            </div>
          ) : (
            <div className="jobs-table">
              <div className="table-header">
                <span>Job Title</span>
                <span>Type</span>
                <span>Status</span>
                <span>Applicants</span>
                <span>Posted</span>
                <span>Actions</span>
              </div>
              {jobs.map((job) => (
                <div key={job.id} className="table-row">
                  <div className="table-title">
                    <div className="job-name">{job.title}</div>
                    <div className="job-loc">📍 {job.location}</div>
                  </div>
                  <span className="badge badge-muted">{job.job_type.replace('_', ' ')}</span>
                  <span className={`badge badge-${STATUS_COLORS[job.status]}`}>{job.status}</span>
                  <span className="applicant-count">{job.applications_count}</span>
                  <span className="date-col">{new Date(job.created_at).toLocaleDateString()}</span>
                  <div className="action-btns">
                    <Link to={`/employer/jobs/${job.id}/applications`} className="btn btn-sm btn-outline">
                      View Apps
                    </Link>
                    <Link to={`/employer/jobs/${job.id}/edit`} className="btn btn-sm btn-outline">Edit</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
