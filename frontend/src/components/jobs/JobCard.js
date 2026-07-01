import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { jobService } from '../../services/api';
import './JobCard.css';

const JOB_TYPE_COLORS = {
  full_time: 'primary',
  remote: 'success',
  part_time: 'warning',
  contract: 'warning',
  internship: 'muted',
  freelance: 'muted',
};

const JOB_TYPE_LABELS = {
  full_time: 'Full Time',
  remote: 'Remote',
  part_time: 'Part Time',
  contract: 'Contract',
  internship: 'Internship',
  freelance: 'Freelance',
};

export default function JobCard({ job, onSaveToggle }) {
  const { user } = useAuth();
  const [saved, setSaved] = useState(job.is_saved || false);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user || saving) return;
    setSaving(true);
    try {
      const { data } = await jobService.toggleSave(job.id);
      setSaved(data.saved);
      if (onSaveToggle) onSaveToggle(job.id, data.saved);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const postedDays = Math.floor((Date.now() - new Date(job.created_at)) / 86400000);
  const postedLabel = postedDays === 0 ? 'Today' : postedDays === 1 ? 'Yesterday' : `${postedDays}d ago`;

  return (
    <Link to={`/jobs/${job.id}`} className="job-card card">
      <div className="job-card-header">
        <div className="company-logo-wrap">
          {job.employer_logo ? (
            <img src={job.employer_logo} alt={job.company_name} className="company-logo" />
          ) : (
            <div className="company-logo-placeholder">
              {job.company_name?.slice(0, 2).toUpperCase()}
            </div>
          )}
        </div>
        <div className="job-card-meta">
          <div className="company-name">{job.company_name}</div>
          <div className="job-title">{job.title}</div>
        </div>
        {user && user.role === 'seeker' && (
          <button
            className={`save-btn ${saved ? 'saved' : ''}`}
            onClick={handleSave}
            disabled={saving}
            title={saved ? 'Remove from saved' : 'Save job'}
          >
            {saved ? '♥' : '♡'}
          </button>
        )}
      </div>

      <div className="job-card-tags">
        <span className={`badge badge-${JOB_TYPE_COLORS[job.job_type] || 'muted'}`}>
          {JOB_TYPE_LABELS[job.job_type] || job.job_type}
        </span>
        {job.is_remote && <span className="badge badge-success">Remote OK</span>}
        <span className="badge badge-muted">📍 {job.location}</span>
      </div>

      {job.skills_required && (
        <div className="job-skills">
          {job.skills_required.split(',').slice(0, 4).map((s, i) => (
            <span key={i} className="skill-tag">{s.trim()}</span>
          ))}
        </div>
      )}

      <div className="job-card-footer">
        <div className="salary">
          {job.salary_min
            ? `${job.salary_currency} ${(job.salary_min / 1000).toFixed(0)}k${job.salary_max ? ` – ${(job.salary_max / 1000).toFixed(0)}k` : '+'}`
            : 'Salary negotiable'}
        </div>
        <div className="job-card-info">
          <span>{job.applications_count} applied</span>
          <span>·</span>
          <span>{postedLabel}</span>
        </div>
      </div>
    </Link>
  );
}
