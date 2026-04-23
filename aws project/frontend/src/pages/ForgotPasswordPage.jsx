import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, Briefcase, ArrowRight, CheckCircle, ArrowLeft, ShieldCheck } from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export default function ForgotPasswordPage() {
  // step: 'email' | 'reset' | 'done'
  const [step, setStep] = useState('email');

  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  /* ── Step 1: Verify email exists ────────────────────────────────── */
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errs = {};
    if (!email.trim()) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = 'Enter a valid email address';
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/check-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Email not found');
      setStep('reset');
    } catch (err) {
      setError(err.message || 'No account found with that email address.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 2: Reset password ─────────────────────────────────────── */
  const handleResetSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const errs = {};
    if (!newPassword) errs.newPassword = 'New password is required';
    else if (newPassword.length < 8) errs.newPassword = 'Password must be at least 8 characters';
    if (!confirmPassword) errs.confirmPassword = 'Please confirm your password';
    else if (newPassword !== confirmPassword) errs.confirmPassword = 'Passwords do not match';
    if (Object.keys(errs).length) { setFieldErrors(errs); return; }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, new_password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Password reset failed');
      setStep('done');
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Shared input style helper ──────────────────────────────────── */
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

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '3rem' }}>
          <div style={{ width: 40, height: 40, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Briefcase size={20} color="white" />
          </div>
          <span style={{ fontSize: '1.375rem', fontWeight: 800, color: 'white', letterSpacing: '-0.02em' }}>TalentAI</span>
        </div>

        <div style={{ width: 64, height: 64, background: 'rgba(99,102,241,0.2)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
          <ShieldCheck size={32} color="#818cf8" />
        </div>

        <h2 style={{ fontSize: 'clamp(1.75rem,3vw,2.5rem)', fontWeight: 900, color: 'white', letterSpacing: '-0.02em', lineHeight: 1.2, marginBottom: '1rem' }}>
          Account<br />Recovery
        </h2>
        <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, marginBottom: '2.5rem', maxWidth: 380 }}>
          Don't worry — it happens. Enter your registered email and we'll help you set a new password instantly.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {['Your account stays secure', 'No email delay — reset instantly', 'Strong password encryption'].map((f) => (
            <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: 'rgba(34,197,94,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <CheckCircle size={14} color="#22c55e" />
              </div>
              <span style={{ fontSize: '0.9375rem', color: 'rgba(255,255,255,0.8)', fontWeight: 500 }}>{f}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL ─────────────────────────────── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem 2rem',
        background: 'var(--gray-50)',
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>

          {/* ── STEP: email ───────────────────────────── */}
          {step === 'email' && (
            <>
              <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
                  Forgot password?
                </h1>
                <p style={{ color: 'var(--gray-500)', fontSize: '0.9375rem' }}>
                  Enter your account email to continue.
                </p>
              </div>

              {error && <ErrorBanner message={error} />}

              <form onSubmit={handleEmailSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '0.375rem' }}>
                    Email address
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => { setEmail(e.target.value); setFieldErrors({}); }}
                      placeholder="you@example.com"
                      autoComplete="email"
                      style={inputStyle(!!fieldErrors.email)}
                      onFocus={(e) => e.target.style.borderColor = 'var(--primary-500)'}
                      onBlur={(e) => e.target.style.borderColor = fieldErrors.email ? '#fca5a5' : 'var(--gray-300)'}
                    />
                  </div>
                  {fieldErrors.email && <p style={{ fontSize: '0.8125rem', color: '#dc2626', marginTop: '0.375rem' }}>{fieldErrors.email}</p>}
                </div>

                <SubmitButton loading={loading} label="Continue" />
              </form>

              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <Link to="/login" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.9375rem', color: 'var(--primary-600)', fontWeight: 600, textDecoration: 'none' }}>
                  <ArrowLeft size={15} /> Back to Sign In
                </Link>
              </div>
            </>
          )}

          {/* ── STEP: reset ───────────────────────────── */}
          {step === 'reset' && (
            <>
              <div style={{ marginBottom: '2rem' }}>
                <div style={{ width: 48, height: 48, borderRadius: 12, background: 'rgba(99,102,241,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
                  <Lock size={22} color="var(--primary-600)" />
                </div>
                <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>
                  Set new password
                </h1>
                <p style={{ color: 'var(--gray-500)', fontSize: '0.9375rem' }}>
                  Resetting password for <strong style={{ color: 'var(--gray-700)' }}>{email}</strong>
                </p>
              </div>

              {error && <ErrorBanner message={error} />}

              <form onSubmit={handleResetSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.125rem' }}>
                {/* New password */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '0.375rem' }}>
                    New password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                    <input
                      type={showNew ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => { setNewPassword(e.target.value); setFieldErrors((v) => ({ ...v, newPassword: '' })); }}
                      placeholder="Min. 8 characters"
                      style={{ ...inputStyle(!!fieldErrors.newPassword), paddingRight: '2.75rem' }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--primary-500)'}
                      onBlur={(e) => e.target.style.borderColor = fieldErrors.newPassword ? '#fca5a5' : 'var(--gray-300)'}
                    />
                    <button type="button" onClick={() => setShowNew((v) => !v)}
                      style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)', padding: 0, display: 'flex' }}>
                      {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {fieldErrors.newPassword && <p style={{ fontSize: '0.8125rem', color: '#dc2626', marginTop: '0.375rem' }}>{fieldErrors.newPassword}</p>}
                </div>

                {/* Confirm password */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: 'var(--gray-700)', marginBottom: '0.375rem' }}>
                    Confirm new password
                  </label>
                  <div style={{ position: 'relative' }}>
                    <Lock size={16} style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
                    <input
                      type={showConfirm ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => { setConfirmPassword(e.target.value); setFieldErrors((v) => ({ ...v, confirmPassword: '' })); }}
                      placeholder="Re-enter new password"
                      style={{ ...inputStyle(!!fieldErrors.confirmPassword), paddingRight: '2.75rem' }}
                      onFocus={(e) => e.target.style.borderColor = 'var(--primary-500)'}
                      onBlur={(e) => e.target.style.borderColor = fieldErrors.confirmPassword ? '#fca5a5' : 'var(--gray-300)'}
                    />
                    <button type="button" onClick={() => setShowConfirm((v) => !v)}
                      style={{ position: 'absolute', right: '0.875rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)', padding: 0, display: 'flex' }}>
                      {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                  {fieldErrors.confirmPassword && <p style={{ fontSize: '0.8125rem', color: '#dc2626', marginTop: '0.375rem' }}>{fieldErrors.confirmPassword}</p>}
                </div>

                <PasswordStrength password={newPassword} />

                <SubmitButton loading={loading} label="Reset Password" />
              </form>

              <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
                <button onClick={() => { setStep('email'); setError(''); setFieldErrors({}); }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.9375rem', color: 'var(--primary-600)', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer' }}>
                  <ArrowLeft size={15} /> Use a different email
                </button>
              </div>
            </>
          )}

          {/* ── STEP: done ────────────────────────────── */}
          {step === 'done' && (
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 72, height: 72,
                borderRadius: '50%',
                background: 'rgba(34,197,94,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 1.5rem',
              }}>
                <CheckCircle size={36} color="#16a34a" />
              </div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '0.75rem' }}>
                Password reset!
              </h1>
              <p style={{ color: 'var(--gray-500)', fontSize: '0.9375rem', lineHeight: 1.7, marginBottom: '2rem' }}>
                Your password has been updated successfully.<br />You can now sign in with your new password.
              </p>
              <Link to="/login"
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                  padding: '0.875rem 2rem',
                  background: 'linear-gradient(135deg, var(--primary-600), var(--primary-700))',
                  color: 'white', borderRadius: 'var(--radius)',
                  fontSize: '0.9375rem', fontWeight: 700, textDecoration: 'none',
                  transition: 'opacity 150ms',
                }}
                onMouseEnter={(e) => e.currentTarget.style.opacity = '0.9'}
                onMouseLeave={(e) => e.currentTarget.style.opacity = '1'}
              >
                Sign In Now <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          div[style*="gridTemplateColumns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
          div[style*="background: linear-gradient(135deg, #0f172a"] { display: none !important; }
        }
      `}</style>
    </div>
  );
}

/* ── Sub-components ─────────────────────────────────────────────── */

function ErrorBanner({ message }) {
  return (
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
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      {message}
    </div>
  );
}

function SubmitButton({ loading, label }) {
  return (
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
      onMouseEnter={(e) => { if (!loading) e.currentTarget.style.opacity = '0.9'; }}
      onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
    >
      {loading ? (
        <>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" style={{ animation: 'spin 0.8s linear infinite' }}>
            <path d="M21 12a9 9 0 11-6.219-8.56" />
          </svg>
          Please wait…
        </>
      ) : (
        <>{label} <ArrowRight size={16} /></>
      )}
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </button>
  );
}

function PasswordStrength({ password }) {
  const getStrength = (p) => {
    if (!p) return { score: 0, label: '', color: 'var(--gray-200)' };
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    const map = [
      { label: '', color: 'var(--gray-200)' },
      { label: 'Weak', color: '#ef4444' },
      { label: 'Fair', color: '#f97316' },
      { label: 'Good', color: '#eab308' },
      { label: 'Strong', color: '#22c55e' },
    ];
    return { score, ...map[score] };
  };

  const { score, label, color } = getStrength(password);
  if (!password) return null;

  return (
    <div>
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.375rem' }}>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: 99, background: i <= score ? color : 'var(--gray-200)', transition: 'background 300ms' }} />
        ))}
      </div>
      {label && <p style={{ fontSize: '0.75rem', color, fontWeight: 600 }}>{label} password</p>}
    </div>
  );
}
