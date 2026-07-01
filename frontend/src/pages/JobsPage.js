import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { jobService } from '../services/api';
import JobCard from '../components/jobs/JobCard';
import './JobsPage.css';

const JOB_TYPES = ['full_time', 'part_time', 'contract', 'remote', 'internship', 'freelance'];
const EXPERIENCE_LEVELS = ['entry', 'mid', 'senior', 'lead', 'executive'];
const TYPE_LABELS = { full_time:'Full Time', part_time:'Part Time', contract:'Contract', remote:'Remote', internship:'Internship', freelance:'Freelance' };
const EXP_LABELS = { entry:'Entry', mid:'Mid', senior:'Senior', lead:'Lead', executive:'Executive' };

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [next, setNext] = useState(null);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    job_type: searchParams.get('job_type') || '',
    experience_level: searchParams.get('experience_level') || '',
    location: searchParams.get('location') || '',
    is_remote: searchParams.get('is_remote') || '',
  });
  const [draftSearch, setDraftSearch] = useState(filters.search);

  const fetchJobs = useCallback(async (params, reset = true) => {
    setLoading(true);
    try {
      const { data } = await jobService.list({ ...params, page: reset ? 1 : page });
      if (reset) {
        setJobs(data.results);
        setPage(1);
      } else {
        setJobs((prev) => [...prev, ...data.results]);
      }
      setCount(data.count);
      setNext(data.next);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    const clean = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    setSearchParams(clean);
    fetchJobs(clean, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const setFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ search: '', job_type: '', experience_level: '', location: '', is_remote: '' });
    setDraftSearch('');
  };

  const loadMore = () => {
    const newPage = page + 1;
    setPage(newPage);
    const clean = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
    jobService.list({ ...clean, page: newPage }).then(({ data }) => {
      setJobs((prev) => [...prev, ...data.results]);
      setNext(data.next);
    });
  };

  const activeFilters = Object.values(filters).filter(Boolean).length;

  return (
    <div className="jobs-page">
      <div className="container">
        <div className="jobs-layout">
          {/* Sidebar Filters */}
          <aside className="filters-sidebar">
            <div className="filters-header">
              <h3 className="filters-title">Filters</h3>
              {activeFilters > 0 && (
                <button className="clear-btn" onClick={clearFilters}>
                  Clear all ({activeFilters})
                </button>
              )}
            </div>

            <div className="filter-group">
              <label className="form-label">Job Type</label>
              {JOB_TYPES.map((type) => (
                <label key={type} className="filter-option">
                  <input
                    type="radio"
                    name="job_type"
                    checked={filters.job_type === type}
                    onChange={() => setFilter('job_type', filters.job_type === type ? '' : type)}
                  />
                  <span>{TYPE_LABELS[type]}</span>
                </label>
              ))}
            </div>

            <div className="filter-group">
              <label className="form-label">Experience Level</label>
              {EXPERIENCE_LEVELS.map((level) => (
                <label key={level} className="filter-option">
                  <input
                    type="radio"
                    name="exp"
                    checked={filters.experience_level === level}
                    onChange={() => setFilter('experience_level', filters.experience_level === level ? '' : level)}
                  />
                  <span>{EXP_LABELS[level]}</span>
                </label>
              ))}
            </div>

            <div className="filter-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-input"
                placeholder="City, country…"
                value={filters.location}
                onChange={(e) => setFilter('location', e.target.value)}
              />
            </div>

            <div className="filter-group">
              <label className="filter-option">
                <input
                  type="checkbox"
                  checked={filters.is_remote === 'true'}
                  onChange={(e) => setFilter('is_remote', e.target.checked ? 'true' : '')}
                />
                <span>Remote OK</span>
              </label>
            </div>
          </aside>

          {/* Jobs List */}
          <main className="jobs-main">
            <div className="jobs-search-bar">
              <form onSubmit={(e) => { e.preventDefault(); setFilter('search', draftSearch); }}>
                <div className="search-input-wrap">
                  <span className="search-icon-sm">🔍</span>
                  <input
                    type="text"
                    className="form-input jobs-search-input"
                    placeholder="Search jobs, skills, companies…"
                    value={draftSearch}
                    onChange={(e) => setDraftSearch(e.target.value)}
                  />
                  <button type="submit" className="btn btn-primary btn-sm">Search</button>
                </div>
              </form>
            </div>

            <div className="jobs-results-header">
              {!loading && (
                <p className="results-count">
                  {count === 0 ? 'No jobs found' : `${count} job${count !== 1 ? 's' : ''} found`}
                  {filters.search && <span> for "<strong>{filters.search}</strong>"</span>}
                </p>
              )}
            </div>

            {loading && jobs.length === 0 ? (
              <div className="jobs-skeleton">
                {[...Array(6)].map((_, i) => <div key={i} className="skeleton-card" />)}
              </div>
            ) : jobs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔍</div>
                <h3>No jobs match your filters</h3>
                <p>Try adjusting your search or clearing filters.</p>
                <button className="btn btn-outline" onClick={clearFilters}>Clear filters</button>
              </div>
            ) : (
              <>
                <div className="jobs-list">
                  {jobs.map((job) => <JobCard key={job.id} job={job} />)}
                </div>
                {next && (
                  <div className="load-more">
                    <button className="btn btn-outline" onClick={loadMore} disabled={loading}>
                      {loading ? <span className="spinner" /> : 'Load more jobs'}
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
