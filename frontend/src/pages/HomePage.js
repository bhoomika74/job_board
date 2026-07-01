import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { jobService } from '../services/api';
import JobCard from '../components/jobs/JobCard';
import './HomePage.css';

const STATS = [
  { label: 'Active Jobs', value: '2,400+' },
  { label: 'Companies Hiring', value: '580+' },
  { label: 'Hires Made', value: '14k+' },
];

const CATEGORIES = [
  { icon: '⚡', label: 'Engineering', count: 840 },
  { icon: '🎨', label: 'Design', count: 320 },
  { icon: '📊', label: 'Product', count: 210 },
  { icon: '📣', label: 'Marketing', count: 175 },
  { icon: '🔒', label: 'Security', count: 130 },
  { icon: '🤖', label: 'AI / ML', count: 295 },
];

export default function HomePage() {
  const [recentJobs, setRecentJobs] = useState([]);
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    jobService.list({ page_size: 6 })
      .then(({ data }) => setRecentJobs(data.results || []))
      .catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) navigate(`/jobs?search=${encodeURIComponent(search)}`);
    else navigate('/jobs');
  };

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-bg-grid" />
        <div className="hero-glow" />
        <div className="container hero-content">
          <div className="hero-eyebrow">
            <span className="badge badge-primary">✦ Now hiring in 50+ categories</span>
          </div>
          <h1 className="hero-title">
            Find work that<br />
            <span className="gradient-text">actually fits you</span>
          </h1>
          <p className="hero-subtitle">
            Browse thousands of curated roles from top companies. No noise — just real opportunities, matched to your skills.
          </p>

          <form className="search-bar" onSubmit={handleSearch}>
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Job title, company, or keyword…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
            <button type="submit" className="btn btn-primary">Search Jobs</button>
          </form>

          <div className="hero-stats">
            {STATS.map((s) => (
              <div key={s.label} className="hero-stat">
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Browse by category</h2>
            <Link to="/jobs" className="section-link">See all →</Link>
          </div>
          <div className="categories-grid">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.label}
                to={`/jobs?search=${cat.label}`}
                className="category-card card"
              >
                <span className="category-icon">{cat.icon}</span>
                <div className="category-label">{cat.label}</div>
                <div className="category-count">{cat.count} openings</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Jobs */}
      {recentJobs.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">Latest opportunities</h2>
              <Link to="/jobs" className="section-link">View all jobs →</Link>
            </div>
            <div className="jobs-grid">
              {recentJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section cta-section">
        <div className="container">
          <div className="cta-card card">
            <div className="cta-content">
              <h2 className="cta-title">Hiring? Post your role in minutes.</h2>
              <p className="cta-subtitle">Reach thousands of qualified candidates. Free to post for your first job.</p>
            </div>
            <div className="cta-actions">
              <Link to="/register?role=employer" className="btn btn-primary btn-lg">Post a Job</Link>
              <Link to="/jobs" className="btn btn-outline btn-lg">Browse Talent</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
