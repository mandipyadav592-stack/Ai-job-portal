import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, Briefcase, ArrowRight, Users, CheckCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'candidate',        // ✅ FIX: role is selectable, not hidden
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
    setErrors(v => ({ ...v, [name]: '' }));
  };

  const validate = () => {
    const errs = {};
    if (!form.first_name.trim()) errs.first_name = 'First name is required';
    if (!form.last_name.trim()) errs.last_name = 'Last name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    else if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;
    setLoading(true);
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.response?.data?.detail || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (hasError) => ({
    width: '100%',
    padding: '0.75rem 0.875rem 0.75rem 2.5rem',
    border: `1.5px solid ${hasError ? '#fca5a5' : 'var(--gray-300)'}`,
    borderRadius: 'var(--radius)',
    fontSize: '0.9375rem',
    outline: 'none',
    background: 'white',
    color: 'var(--gray-900)',
    boxSizing: 'border-box',
    transition: 'border-color 150ms',
  });

  const labelStyle = {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: 'var(--gray-700)',
    marginBottom: '0.375rem',
  };

  const errorStyle = {
    fontSize: '0.8125rem',
    color: '#dc2626',
    marginTop: '0.375rem',
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      fontFamily: 'var(--font-sans)',
    }}>
      {/* ── LEFT PANEL ──────────────────────────────── */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 60%, #2e1065 100%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '3rem 3.5rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'absolute', top: '-80px', right: '-80px', width: 300, height: 300, background: 'rgba(99,102,241,0.15)', borderRadius: '50%', filter: 'blur(60px)' }} />
        <div style={{ position: 'absolute', bottom: '-60px', left: '-60px', width: 240, height: 240, background: 'rgba(139,92,246,0.12)', borderRadius: '50%', filter: 'blur(50px)' }} />

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '3rem' }}>
          <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Briefcase size={20} color="white" />
          </div>
          <span style={{ fontSize: '1.375rem', fontWeight: 800, color: 'white', letterSpacing: '-0.02em' }}>TalentAI</span>
        </div>

        <h2 style={{ fontSize: 'clamp(1.75rem,3vw,2.5rem)', fontWeight: 900, color: 'white', letterSpacing: '-0.02em', lineHeight: 1.2, marginBottom: '1rem' }}>
          Join 2 Million<br />Professionals
        </h2>
        <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, marginBottom: '2.5rem', maxWidth: 380 }}>
          Whether you're searching for a job or hiring talent, TalentAI's AI-powered platform gives you the edge.
        </p>

        {[
          'Free forever for job seekers',
          'AI-powered resume scoring',
          'Personalized job recommendations',
          'Smart candidate ranking for recruiters',
        ].map(f => (
          <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.875rem' }}>
            <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(34,197,94,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <CheckCircle size={14} color="#22c55e" />
            </div>
            <span style={{ fontSize: '0.9375rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>{f}</span>
          </div>
        ))}
      </div>

      {/* ── RIGHT PANEL ─────────────────────────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2.5rem 2rem',
        background: 'var(--gray-50)',
        overflowY: 'auto',
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          <div style={{ marginBottom: '1.75rem' }}>
            <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
              Create your account
            </h1>
            <p style={{ color: 'var(--gray-500)', fontSize: '0.9375rem' }}>
              Free to join. Start in seconds.
            </p>
          </div>

          {/* ✅ FIX: Role selector — was completely missing in the old stub */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '1.5rem' }}>
            {[
              { value: 'candidate', label: 'Job Seeker', icon: <User size={20} />, desc: 'Find jobs & grow your career' },
              { value: 'recruiter', label: 'Recruiter', icon: <Users size={20} />, desc: 'Post jobs & hire talent' },
            ].map(opt => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setForm(f => ({ ...f, role: opt.value }))}
                style={{
                  padding: '1rem',
                  border: `2px solid ${form.role === opt.value ? 'var(--primary-500)' : 'var(--gray-200)'}`,
                  borderRadius: 'var(--radius)',
                  background: form.role === opt.value ? 'var(--primary-50)' : 'white',
                  cursor: 'pointer',
                  textAlign: 'left',
                  transition: 'all 150ms',
                }}
              >
                <div style={{ color: form.role === opt.value ? 'var(--primary-600)' : 'var(--gray-500)', marginBottom: '0.375rem' }}>
                  {opt.icon}
                </div>
                <p style={{ fontWeight: 700, fontSize: '0.875rem', color: form.role === opt.value ? 'var(--primary-700)' : 'var(--gray-800)', marginBottom: '0.25rem' }}>
                  {opt.label}
                </p>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', lineHeight: 1.4 }}>
                  {opt.desc}
                </p>
              </button>
            ))}
          </div>

          {/* Server error */}
          {serverError && (
            <div style={{
              padding: '0.75rem 1rem',
              background: '#fef2f2',
              border: '1px solid #fecaca',
              borderRadius: 'var(--radius)',
              color: '#dc2626',
              fontSize: '0.875rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {/* Name row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={labelStyle}>First name</label>
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                  <input
                    name="first_name"
                    value={form.first_name}
                    onChange={handleChange}
                    placeholder="Priya"
                    autoComplete="given-name"
                    style={inputStyle(errors.first_name)}
                    onFocus={e => e.target.style.borderColor = 'var(--primary-500)'}
                    onBlur={e => e.target.style.borderColor = errors.first_name ? '#fca5a5' : 'var(--gray-300)'}
                  />
                </div>
                {errors.first_name && <p style={errorStyle}>{errors.first_name}</p>}
              </div>
              <div>
                <label style={labelStyle}>Last name</label>
                <div style={{ position: 'relative' }}>
                  <User size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                  <input
                    name="last_name"
                    value={form.last_name}
                    onChange={handleChange}
                    placeholder="Sharma"
                    autoComplete="family-name"
                    style={inputStyle(errors.last_name)}
                    onFocus={e => e.target.style.borderColor = 'var(--primary-500)'}
                    onBlur={e => e.target.style.borderColor = errors.last_name ? '#fca5a5' : 'var(--gray-300)'}
                  />
                </div>
                {errors.last_name && <p style={errorStyle}>{errors.last_name}</p>}
              </div>
            </div>

            {/* Email */}
            <div>
              <label style={labelStyle}>Email address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  style={inputStyle(errors.email)}
                  onFocus={e => e.target.style.borderColor = 'var(--primary-500)'}
                  onBlur={e => e.target.style.borderColor = errors.email ? '#fca5a5' : 'var(--gray-300)'}
                />
              </div>
              {errors.email && <p style={errorStyle}>{errors.email}</p>}
            </div>

            {/* Password */}
            <div>
              <label style={labelStyle}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  style={{ ...inputStyle(errors.password), paddingRight: '2.75rem' }}
                  onFocus={e => e.target.style.borderColor = 'var(--primary-500)'}
                  onBlur={e => e.target.style.borderColor = errors.password ? '#fca5a5' : 'var(--gray-300)'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(v => !v)}
                  style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)', padding: 0, display: 'flex', alignItems: 'center' }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {errors.password && <p style={errorStyle}>{errors.password}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.875rem',
                background: loading ? 'var(--primary-400)' : 'linear-gradient(135deg, var(--primary-600), var(--primary-700))',
                color: 'white',
                border: 'none',
                borderRadius: 'var(--radius)',
                fontSize: '0.9375rem',
                fontWeight: 700,
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                marginTop: '0.25rem',
                transition: 'opacity 150ms',
              }}
              onMouseEnter={e => { if (!loading) e.currentTarget.style.opacity = '0.9'; }}
              onMouseLeave={e => { e.currentTarget.style.opacity = '1'; }}
            >
              {loading ? (
                <>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" style={{ animation: 'spin 0.8s linear infinite' }}>
                    <path d="M21 12a9 9 0 11-6.219-8.56" />
                  </svg>
                  Creating account…
                </>
              ) : (
                <>
                  Create Account <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p style={{ textAlign: 'center', fontSize: '0.9375rem', color: 'var(--gray-600)', marginTop: '1.5rem' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary-600)', fontWeight: 700, textDecoration: 'none' }}>
              Sign in
            </Link>
          </p>

          <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '1rem', lineHeight: 1.6 }}>
            By creating an account, you agree to our{' '}
            <a href="#" style={{ color: 'var(--gray-500)' }}>Terms of Service</a>
            {' '}and{' '}
            <a href="#" style={{ color: 'var(--gray-500)' }}>Privacy Policy</a>.
          </p>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
          div[style*="background: linear-gradient(135deg, #0f172a"] { display: none !important; }
        }
      `}</style>
    </div>
  );
}