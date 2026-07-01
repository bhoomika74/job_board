import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { jobService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './PostJobPage.css';

const JOB_TYPES = ['full_time','part_time','contract','remote','internship','freelance'];
const EXP_LEVELS = ['entry','mid','senior','lead','executive'];
const CURRENCIES = ['USD','EUR','GBP','INR','CAD','AUD'];
const TYPE_LABELS = { full_time:'Full Time', part_time:'Part Time', contract:'Contract', remote:'Remote', internship:'Internship', freelance:'Freelance' };
const EXP_LABELS = { entry:'Entry Level', mid:'Mid Level', senior:'Senior Level', lead:'Lead / Principal', executive:'Executive' };

const EMPTY_FORM = {
  title: '', company_name: '', description: '', requirements: '',
  responsibilities: '', location: '', job_type: 'full_time',
  experience_level: 'mid', salary_min: '', salary_max: '',
  salary_currency: 'USD', skills_required: '', is_remote: false,
  status: 'open', application_deadline: '',
};

export default function PostJobPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEdit);

  useEffect(() => {
    if (user && user.role !== 'employer') { navigate('/'); return; }
    if (isEdit) {
      jobService.detail(id)
        .then(({ data }) => {
          setForm({
            title: data.title || '', company_name: data.company_name || '',
            description: data.description || '', requirements: data.requirements || '',
            responsibilities: data.responsibilities || '', location: data.location || '',
            job_type: data.job_type || 'full_time', experience_level: data.experience_level || 'mid',
            salary_min: data.salary_min || '', salary_max: data.salary_max || '',
            salary_currency: data.salary_currency || 'USD', skills_required: data.skills_required || '',
            is_remote: data.is_remote || false, status: data.status || 'open',
            application_deadline: data.application_deadline || '',
          });
        })
        .finally(() => setFetchLoading(false));
    }
  }, [user, navigate, id, isEdit]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({}); setLoading(true);
    const payload = { ...form, company_name: form.company_name || user?.company_name };
    try {
      if (isEdit) {
        await jobService.update(id, payload);
        navigate(`/jobs/${id}`);
      } else {
        const { data } = await jobService.create(payload);
        navigate(`/jobs/${data.id}`);
      }
    } catch (err) {
      setErrors(err.response?.data || {});
    } finally {
      setLoading(false);
    }
  };

  if (fetchLoading) return <div className="page-loader"><div className="spinner" /></div>;

  return (
    <div className="post-job-page">
      <div className="container">
        <div className="post-job-layout">
          <div className="post-job-form">
            <h1 className="post-job-title">{isEdit ? 'Edit Job' : 'Post a New Job'}</h1>
            <p className="post-job-subtitle">Fill in the details to attract the right candidates.</p>

            {errors.non_field_errors && <div className="alert alert-error">{errors.non_field_errors}</div>}

            <form onSubmit={handleSubmit}>
              {/* Basic Info */}
              <div className="form-section">
                <h2 className="form-section-title">Basic Information</h2>
                <div className="form-group">
                  <label className="form-label">Job Title *</label>
                  <input name="title" className="form-input" placeholder="e.g. Senior React Developer"
                    value={form.title} onChange={handleChange} required />
                  {errors.title && <div className="form-error">{errors.title}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Company Name</label>
                  <input name="company_name" className="form-input"
                    placeholder={user?.company_name || 'Your company'}
                    value={form.company_name} onChange={handleChange} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Location *</label>
                    <input name="location" className="form-input" placeholder="e.g. San Francisco, CA"
                      value={form.location} onChange={handleChange} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Application Deadline</label>
                    <input name="application_deadline" type="date" className="form-input"
                      value={form.application_deadline} onChange={handleChange} />
                  </div>
                </div>
                <label className="form-label checkbox-label">
                  <input type="checkbox" name="is_remote" checked={form.is_remote} onChange={handleChange} />
                  <span>Remote work available</span>
                </label>
              </div>

              {/* Job Details */}
              <div className="form-section">
                <h2 className="form-section-title">Job Details</h2>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Job Type</label>
                    <select name="job_type" className="form-input" value={form.job_type} onChange={handleChange}>
                      {JOB_TYPES.map((t) => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Experience Level</label>
                    <select name="experience_level" className="form-input" value={form.experience_level} onChange={handleChange}>
                      {EXP_LEVELS.map((l) => <option key={l} value={l}>{EXP_LABELS[l]}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Skills Required</label>
                  <input name="skills_required" className="form-input"
                    placeholder="e.g. Python, Django, PostgreSQL, React (comma-separated)"
                    value={form.skills_required} onChange={handleChange} />
                </div>
              </div>

              {/* Salary */}
              <div className="form-section">
                <h2 className="form-section-title">Compensation</h2>
                <div className="salary-row">
                  <div className="form-group">
                    <label className="form-label">Currency</label>
                    <select name="salary_currency" className="form-input" value={form.salary_currency} onChange={handleChange}>
                      {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min Salary / year</label>
                    <input name="salary_min" type="number" className="form-input" placeholder="80000"
                      value={form.salary_min} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Max Salary / year</label>
                    <input name="salary_max" type="number" className="form-input" placeholder="120000"
                      value={form.salary_max} onChange={handleChange} />
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="form-section">
                <h2 className="form-section-title">Job Content</h2>
                <div className="form-group">
                  <label className="form-label">Job Description *</label>
                  <textarea name="description" className="form-input" rows={6}
                    placeholder="Describe the role, team, and what makes this opportunity exciting…"
                    value={form.description} onChange={handleChange} required />
                  {errors.description && <div className="form-error">{errors.description}</div>}
                </div>
                <div className="form-group">
                  <label className="form-label">Responsibilities</label>
                  <textarea name="responsibilities" className="form-input" rows={4}
                    placeholder="List key responsibilities, one per line…"
                    value={form.responsibilities} onChange={handleChange} />
                </div>
                <div className="form-group">
                  <label className="form-label">Requirements</label>
                  <textarea name="requirements" className="form-input" rows={4}
                    placeholder="List qualifications and requirements, one per line…"
                    value={form.requirements} onChange={handleChange} />
                </div>
              </div>

              {/* Status */}
              <div className="form-section">
                <h2 className="form-section-title">Publishing</h2>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select name="status" className="form-input" value={form.status} onChange={handleChange}>
                    <option value="open">Open — visible to job seekers</option>
                    <option value="draft">Draft — save without publishing</option>
                    <option value="closed">Closed — no longer accepting</option>
                  </select>
                </div>
              </div>

              <div className="post-job-actions">
                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                  {loading ? <><span className="spinner" /> {isEdit ? 'Saving…' : 'Publishing…'}</> : (isEdit ? 'Save Changes' : 'Publish Job')}
                </button>
                <button type="button" className="btn btn-outline btn-lg" onClick={() => navigate(-1)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>

          <aside className="post-job-tips">
            <div className="card tips-card">
              <h3 className="tips-title">✦ Tips for a great listing</h3>
              <ul className="tips-list">
                <li>Be specific about the role — vague titles get fewer applicants.</li>
                <li>Include salary range — listings with pay get 3× more applications.</li>
                <li>List the top 5–8 required skills, not 20.</li>
                <li>Describe your team culture and what makes it a great place to work.</li>
                <li>Set a clear deadline so candidates know when to apply.</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
