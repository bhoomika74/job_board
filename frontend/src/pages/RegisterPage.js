import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: '', email: '', password: '', password2: '',
    role: searchParams.get('role') || 'seeker',
    first_name: '', last_name: '', company_name: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({}); setLoading(true);
    try {
      await authService.register(form);
      await login(form.email, form.password);
      navigate(form.role === 'employer' ? '/employer/dashboard' : '/jobs');
    } catch (err) {
      const data = err.response?.data || {};
      setErrors(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card card">
        <div className="auth-logo">⬡ HireHive</div>
        <h1 className="auth-title">Create your account</h1>
        <p className="auth-subtitle">Join thousands of professionals on HireHive.</p>

        {errors.non_field_errors && <div className="alert alert-error">{errors.non_field_errors}</div>}

        <div className="role-toggle">
          {['seeker', 'employer'].map((role) => (
            <button
              key={role}
              type="button"
              className={`role-btn ${form.role === role ? 'active' : ''}`}
              onClick={() => setForm({ ...form, role })}
            >
              {role === 'seeker' ? '👤 Job Seeker' : '🏢 Employer'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">First Name</label>
              <input name="first_name" className="form-input" placeholder="Jane"
                value={form.first_name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Last Name</label>
              <input name="last_name" className="form-input" placeholder="Smith"
                value={form.last_name} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Username</label>
            <input name="username" className="form-input" placeholder="janesmith"
              value={form.username} onChange={handleChange} required />
            {errors.username && <div className="form-error">{errors.username}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input name="email" type="email" className="form-input" placeholder="you@example.com"
              value={form.email} onChange={handleChange} required />
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          {form.role === 'employer' && (
            <div className="form-group">
              <label className="form-label">Company Name</label>
              <input name="company_name" className="form-input" placeholder="Acme Corp"
                value={form.company_name} onChange={handleChange} required />
              {errors.company_name && <div className="form-error">{errors.company_name}</div>}
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Password</label>
            <input name="password" type="password" className="form-input" placeholder="Min. 8 characters"
              value={form.password} onChange={handleChange} required />
            {errors.password && <div className="form-error">{errors.password}</div>}
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input name="password2" type="password" className="form-input" placeholder="Repeat password"
              value={form.password2} onChange={handleChange} required />
          </div>

          <button type="submit" className="btn btn-primary auth-submit" disabled={loading}>
            {loading ? <><span className="spinner" /> Creating account…</> : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login" className="auth-link">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
