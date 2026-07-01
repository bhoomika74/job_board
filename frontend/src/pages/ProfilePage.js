import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    first_name: user?.first_name || '', last_name: user?.last_name || '',
    bio: user?.bio || '', phone: user?.phone || '', location: user?.location || '',
    website: user?.website || '', company_name: user?.company_name || '',
    company_description: user?.company_description || '', skills: user?.skills || '',
    experience_years: user?.experience_years || 0, linkedin: user?.linkedin || '',
    github: user?.github || '',
  });
  const [logo, setLogo] = useState(null);
  const [resume, setResume] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true); setSuccess(''); setError('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    if (logo) fd.append('company_logo', logo);
    if (resume) fd.append('resume', resume);
    try {
      const { data } = await authService.updateProfile(fd);
      updateUser(data);
      setSuccess('Profile saved successfully!');
    } catch (err) {
      setError('Failed to save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-layout">
          <div className="profile-form-wrap">
            <h1 className="profile-title">Your Profile</h1>
            <p className="profile-subtitle">
              {user?.role === 'employer' ? 'Manage your company profile.' : 'Help employers know who you are.'}
            </p>

            {success && <div className="alert alert-success">{success}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-section">
                <h2 className="form-section-title">Personal Info</h2>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input name="first_name" className="form-input" value={form.first_name} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input name="last_name" className="form-input" value={form.last_name} onChange={handleChange} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Bio</label>
                  <textarea name="bio" className="form-input" rows={3}
                    placeholder="Tell us about yourself…"
                    value={form.bio} onChange={handleChange} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input name="phone" className="form-input" value={form.phone} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input name="location" className="form-input" placeholder="City, Country"
                      value={form.location} onChange={handleChange} />
                  </div>
                </div>
              </div>

              {user?.role === 'employer' ? (
                <div className="form-section">
                  <h2 className="form-section-title">Company Info</h2>
                  <div className="form-group">
                    <label className="form-label">Company Name</label>
                    <input name="company_name" className="form-input" value={form.company_name} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company Description</label>
                    <textarea name="company_description" className="form-input" rows={4}
                      value={form.company_description} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Website</label>
                    <input name="website" type="url" className="form-input" placeholder="https://..."
                      value={form.website} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company Logo</label>
                    <input type="file" className="form-input" accept="image/*"
                      onChange={(e) => setLogo(e.target.files[0])} />
                    {user?.company_logo && !logo && (
                      <img src={user.company_logo} alt="logo" className="logo-preview" />
                    )}
                  </div>
                </div>
              ) : (
                <div className="form-section">
                  <h2 className="form-section-title">Professional Info</h2>
                  <div className="form-group">
                    <label className="form-label">Skills (comma-separated)</label>
                    <input name="skills" className="form-input" placeholder="Python, Django, React, PostgreSQL…"
                      value={form.skills} onChange={handleChange} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Years of Experience</label>
                    <input name="experience_years" type="number" min="0" max="50" className="form-input"
                      value={form.experience_years} onChange={handleChange} />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">LinkedIn URL</label>
                      <input name="linkedin" type="url" className="form-input"
                        placeholder="https://linkedin.com/in/…"
                        value={form.linkedin} onChange={handleChange} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">GitHub URL</label>
                      <input name="github" type="url" className="form-input"
                        placeholder="https://github.com/…"
                        value={form.github} onChange={handleChange} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Resume / CV</label>
                    <input type="file" className="form-input" accept=".pdf,.doc,.docx"
                      onChange={(e) => setResume(e.target.files[0])} />
                    {user?.resume && !resume && (
                      <a href={user.resume} target="_blank" rel="noopener noreferrer"
                        style={{ display: 'block', marginTop: 8, fontSize: '0.82rem', color: 'var(--color-primary)' }}>
                        View current resume ↗
                      </a>
                    )}
                  </div>
                </div>
              )}

              <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
                {saving ? <><span className="spinner" /> Saving…</> : 'Save Profile'}
              </button>
            </form>
          </div>

          <aside className="profile-sidebar">
            <div className="card profile-preview-card">
              <div className="profile-avatar-lg">
                {user?.username?.slice(0, 2).toUpperCase()}
              </div>
              <div className="profile-username">{user?.username}</div>
              <div className="profile-email">{user?.email}</div>
              <span className={`badge badge-${user?.role === 'employer' ? 'primary' : 'success'}`} style={{ marginTop: 8 }}>
                {user?.role === 'employer' ? 'Employer' : 'Job Seeker'}
              </span>
              {user?.role === 'employer' && user?.company_name && (
                <div className="profile-company">{user.company_name}</div>
              )}
              {user?.role === 'seeker' && user?.experience_years > 0 && (
                <div className="profile-exp">{user.experience_years} years experience</div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
