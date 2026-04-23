import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

// ============================================================
// BUTTON
// ============================================================
export const Button = forwardRef(({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconRight,
  full = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}, ref) => {
  const variantClass = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
    success: 'btn-success',
  }[variant] || 'btn-primary';

  const sizeClass = {
    xs: 'btn-xs',
    sm: 'btn-sm',
    md: '',
    lg: 'btn-lg',
    xl: 'btn-xl',
  }[size] || '';

  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`btn ${variantClass} ${sizeClass} ${full ? 'btn-full' : ''} ${className}`}
      {...props}
    >
      {loading ? <Loader2 className="animate-spin" style={{ width: 16, height: 16 }} /> : icon}
      {children}
      {!loading && iconRight}
    </button>
  );
});
Button.displayName = 'Button';

// ============================================================
// CARD
// ============================================================
export function Card({ children, title, subtitle, action, className = '', padding = true, hover = true }) {
  return (
    <div className={`card ${!hover ? 'card-flat' : ''} ${!padding ? '!p-0' : ''} ${className}`}>
      {(title || action) && (
        <div className="card-header">
          <div>
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================
export function StatCard({ icon, value, label, trend, trendUp, color = 'blue', className = '' }) {
  const colorMap = {
    blue:   { bg: 'bg-blue-50',   text: 'text-blue-600' },
    green:  { bg: 'bg-green-50',  text: 'text-green-600' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600' },
    yellow: { bg: 'bg-yellow-50', text: 'text-yellow-600' },
    red:    { bg: 'bg-red-50',    text: 'text-red-600' },
  };
  const c = colorMap[color] || colorMap.blue;

  return (
    <div className={`stat-card ${className}`}>
      <div className={`stat-card-icon ${c.bg}`}>
        <span className={c.text}>{icon}</span>
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-label">{label}</div>
      {trend !== undefined && (
        <div className={`stat-card-trend ${trendUp ? 'trend-up' : 'trend-down'}`}>
          {trendUp ? '↑' : '↓'} {trend}
        </div>
      )}
    </div>
  );
}

// ============================================================
// BADGE
// ============================================================
export function Badge({ children, color = 'gray', className = '' }) {
  const colorMap = {
    blue: 'badge-blue', green: 'badge-green', yellow: 'badge-yellow',
    red: 'badge-red', gray: 'badge-gray', purple: 'badge-purple',
  };
  return (
    <span className={`badge ${colorMap[color] || 'badge-gray'} ${className}`}>
      {children}
    </span>
  );
}

// Application status badge
export function StatusBadge({ status }) {
  const map = {
    applied:     { color: 'blue',   label: 'Applied' },
    shortlisted: { color: 'yellow', label: 'Shortlisted' },
    rejected:    { color: 'red',    label: 'Rejected' },
    hired:       { color: 'green',  label: 'Hired' },
  };
  const { color, label } = map[status] || { color: 'gray', label: status };
  return <Badge color={color}>{label}</Badge>;
}

// ============================================================
// AVATAR
// ============================================================
export function Avatar({ name = '', size = 'md', src, className = '' }) {
  const initials = name
    .split(' ')
    .map(w => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className={`avatar avatar-${size} avatar-gradient ${className}`}>
      {src ? (
        <img src={src} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      ) : (
        <span>{initials || '?'}</span>
      )}
    </div>
  );
}

// ============================================================
// INPUT
// ============================================================
export const Input = forwardRef(({
  label, error, hint, required, icon, className = '', ...props
}, ref) => (
  <div className="input-group">
    {label && (
      <label className="input-label">
        {label}
        {required && <span className="required">*</span>}
      </label>
    )}
    <div className={icon ? 'input-with-icon' : ''}>
      {icon && <span className="input-icon">{icon}</span>}
      <input
        ref={ref}
        className={`input ${error ? 'error' : ''} ${className}`}
        {...props}
      />
    </div>
    {error && <p className="input-error">{error}</p>}
    {hint && !error && <p className="input-hint">{hint}</p>}
  </div>
));
Input.displayName = 'Input';

// ============================================================
// TEXTAREA
// ============================================================
export const Textarea = forwardRef(({ label, error, required, className = '', ...props }, ref) => (
  <div className="input-group">
    {label && (
      <label className="input-label">
        {label}
        {required && <span className="required">*</span>}
      </label>
    )}
    <textarea
      ref={ref}
      className={`input textarea ${error ? 'error' : ''} ${className}`}
      {...props}
    />
    {error && <p className="input-error">{error}</p>}
  </div>
));
Textarea.displayName = 'Textarea';

// ============================================================
// SELECT
// ============================================================
export const Select = forwardRef(({ label, error, required, children, className = '', ...props }, ref) => (
  <div className="input-group">
    {label && (
      <label className="input-label">
        {label}
        {required && <span className="required">*</span>}
      </label>
    )}
    <select
      ref={ref}
      className={`input select ${error ? 'error' : ''} ${className}`}
      {...props}
    >
      {children}
    </select>
    {error && <p className="input-error">{error}</p>}
  </div>
));
Select.displayName = 'Select';

// ============================================================
// SKELETON
// ============================================================
export function Skeleton({ width, height = '1rem', className = '', rounded = false }) {
  return (
    <div
      className={`skeleton ${className}`}
      style={{
        width: width || '100%',
        height,
        borderRadius: rounded ? '9999px' : undefined,
      }}
    />
  );
}

export function SkeletonCard({ lines = 3 }) {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <Skeleton height="1.25rem" width="60%" />
      {Array.from({ length: lines - 1 }).map((_, i) => (
        <Skeleton key={i} height="0.9rem" width={i % 2 === 0 ? '80%' : '50%'} />
      ))}
    </div>
  );
}

// ============================================================
// PROGRESS BAR
// ============================================================
export function ProgressBar({ value, max = 100, color = 'var(--primary-600)', showLabel = false, height = 8 }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const col = pct >= 70 ? 'var(--green-500)' : pct >= 40 ? 'var(--yellow-500)' : 'var(--red-500)';

  return (
    <div>
      <div className="progress-bar" style={{ height }}>
        <div
          className="progress-fill"
          style={{ width: `${pct}%`, background: color === 'auto' ? col : color }}
        />
      </div>
      {showLabel && (
        <div style={{ textAlign: 'right', fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.2rem' }}>
          {Math.round(pct)}%
        </div>
      )}
    </div>
  );
}

// ============================================================
// SCORE CIRCLE
// ============================================================
export function ScoreCircle({ score, size = 100, strokeWidth = 8 }) {
  const r = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 70 ? '#22c55e' : score >= 40 ? '#f59e0b' : '#ef4444';

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--gray-200)" strokeWidth={strokeWidth} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.8s ease' }}
        />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center'
      }}>
        <span style={{ fontSize: size * 0.22, fontWeight: 800, color: 'var(--gray-900)', lineHeight: 1 }}>{score}</span>
        <span style={{ fontSize: size * 0.11, color: 'var(--gray-400)', fontWeight: 600 }}>/ 100</span>
      </div>
    </div>
  );
}

// ============================================================
// MODAL
// ============================================================
export function Modal({ open, onClose, title, children, maxWidth = 520 }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth }}>
        <div className="modal-header">
          <h2 className="modal-title">{title}</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose} style={{ padding: '0.375rem' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6 6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ============================================================
// EMPTY STATE
// ============================================================
export function EmptyState({ icon, title, text, action }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3 className="empty-state-title">{title}</h3>
      {text && <p className="empty-state-text">{text}</p>}
      {action}
    </div>
  );
}

// ============================================================
// DIVIDER
// ============================================================
export function Divider({ label }) {
  if (label) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1rem 0' }}>
        <div className="divider" style={{ margin: 0, flex: 1 }} />
        <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)', fontWeight: 600, whiteSpace: 'nowrap' }}>{label}</span>
        <div className="divider" style={{ margin: 0, flex: 1 }} />
      </div>
    );
  }
  return <div className="divider" />;
}

// ============================================================
// SKILL TAG
// ============================================================
export function SkillTag({ skill, matched = false, onRemove }) {
  return (
    <span className={`skill-tag ${matched ? 'matched' : ''}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
      {skill}
      {onRemove && (
        <button
          onClick={onRemove}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', display: 'flex', padding: 0 }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M18 6 6 18M6 6l12 12"/>
          </svg>
        </button>
      )}
    </span>
  );
}

// ============================================================
// TABS
// ============================================================
export function Tabs({ tabs, active, onChange }) {
  return (
    <div style={{
      display: 'flex',
      gap: '0.25rem',
      background: 'var(--gray-100)',
      borderRadius: 'var(--radius)',
      padding: '0.25rem',
      width: 'fit-content',
    }}>
      {tabs.map(tab => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          style={{
            padding: '0.4375rem 0.875rem',
            borderRadius: '0.375rem',
            fontSize: '0.875rem',
            fontWeight: 600,
            border: 'none',
            cursor: 'pointer',
            transition: 'all 150ms ease',
            background: active === tab.id ? 'white' : 'transparent',
            color: active === tab.id ? 'var(--gray-900)' : 'var(--gray-500)',
            boxShadow: active === tab.id ? '0 1px 2px rgb(0 0 0/0.05)' : 'none',
          }}
        >
          {tab.label}
          {tab.count !== undefined && (
            <span style={{
              marginLeft: '0.375rem',
              background: active === tab.id ? 'var(--primary-100)' : 'var(--gray-200)',
              color: active === tab.id ? 'var(--primary-700)' : 'var(--gray-500)',
              padding: '0 0.375rem',
              borderRadius: '9999px',
              fontSize: '0.7rem',
              fontWeight: 700,
            }}>
              {tab.count}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
