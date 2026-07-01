import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobService } from '../services/api';
import JobCard from '../components/jobs/JobCard';

export default function SavedJobsPage() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobService.savedJobs()
      .then(({ data }) => {
        const jobs = (Array.isArray(data) ? data : data.results || []).map((s) => s.job);
        setSavedJobs(jobs);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleUnsave = (jobId) => {
    setSavedJobs((prev) => prev.filter((j) => j.id !== jobId));
  };

  return (
    <div style={{ padding: '40px 0 80px' }}>
      <div className="container">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, marginBottom: 8 }}>Saved Jobs</h1>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: 32 }}>{savedJobs.length} saved job{savedJobs.length !== 1 ? 's' : ''}</p>

        {loading ? (
          <div className="page-loader"><div className="spinner" /></div>
        ) : savedJobs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">♡</div>
            <h3>No saved jobs yet</h3>
            <p>Heart jobs while browsing to save them here.</p>
            <Link to="/jobs" className="btn btn-primary">Browse Jobs</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 16 }}>
            {savedJobs.map((job) => (
              <JobCard key={job.id} job={{ ...job, is_saved: true }} onSaveToggle={handleUnsave} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
