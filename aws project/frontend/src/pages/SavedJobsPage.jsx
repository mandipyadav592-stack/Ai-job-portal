import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Bookmark, MapPin, Briefcase, DollarSign, TrendingUp, Trash2 } from 'lucide-react';
import { Button, Card, SkillTag, EmptyState } from '../components/ui';

function SavedJobCard({ savedJob, onUnsave }) {
  const job = savedJob.job;
  const formatSalary = (min, max) => {
    if (!min && !max) return null;
    const fmt = v => v >= 100000 ? `₹${(v / 100000).toFixed(0)}L` : `₹${v.toLocaleString()}`;
    return `${fmt(min)} – ${fmt(max)}`;
  };
  const salary = formatSalary(job?.salary_min, job?.salary_max);

  return (
    <div className="job-card animate-fadeIn" style={{ position: 'relative' }}>
      <button
        onClick={() => onUnsave(job.id)}
        style={{ position: 'absolute', top: '1rem', right: '1rem', color: 'var(--gray-400)', background: 'none', border: 'none', cursor: 'pointer', transition: 'color 150ms' }}
        title="Remove from saved"
        onMouseEnter={e => e.currentTarget.style.color = 'var(--red-500)'}
        onMouseLeave={e => e.currentTarget.style.color = 'var(--gray-400)'}
      >
        <Trash2 size={17} />
      </button>

      <div className="job-card-header">
        <div className="company-logo">{job?.company?.[0] || '?'}</div>
        <div style={{ flex: 1, minWidth: 0, paddingRight: '2rem' }}>
          <Link to={`/jobs/${job?.id}`}>
            <h2 className="job-title">{job?.title}</h2>
          </Link>
          <p className="job-company">{job?.company}</p>
        </div>
      </div>

      <div className="job-meta">
        {job?.location && <span className="job-meta-item"><MapPin size={13} /> {job.location}</span>}
        {job?.job_type && <span className="job-meta-item"><Briefcase size={13} /> {job.job_type}</span>}
        {salary && <span className="job-meta-item"><DollarSign size={13} /> {salary}</span>}
        {job?.experience_min !== undefined && <span className="job-meta-item"><TrendingUp size={13} /> {job.experience_min}+ yrs</span>}
      </div>

      {job?.description && <p className="job-description">{job.description}</p>}

      {job?.skills?.length > 0 && (
        <div className="job-skills">
          {job.skills.slice(0, 5).map(s => <SkillTag key={s} skill={s} />)}
        </div>
      )}

      <div className="job-card-footer">
        <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>
          Saved {savedJob.saved_at ? new Date(savedJob.saved_at).toLocaleDateString() : ''}
        </span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to={`/jobs/${job?.id}`}>
            <Button size="sm" variant="secondary">View Details</Button>
          </Link>
          <Link to={`/jobs/${job?.id}`}>
            <Button size="sm">Apply Now</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function SavedJobsPage() {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchSavedJobs(); }, []);

  const fetchSavedJobs = async () => {
    try {
      const res = await axios.get('/saved-jobs');
      setSavedJobs(res.data);
    } catch {
      toast.error('Failed to load saved jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleUnsave = async (jobId) => {
    try {
      await axios.delete(`/saved-jobs/${jobId}`);
      setSavedJobs(prev => prev.filter(s => s.job_id !== jobId && s.job?.id !== jobId));
      toast.success('Job removed from saved');
    } catch {
      toast.error('Failed to remove job');
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
          Saved Jobs
        </h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>
          {savedJobs.length} job{savedJobs.length !== 1 ? 's' : ''} saved
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="skeleton" style={{ height: '1.25rem', width: '50%', borderRadius: 4 }} />
              <div className="skeleton" style={{ height: '3rem', borderRadius: 4 }} />
              <div className="skeleton" style={{ height: '1.5rem', width: '70%', borderRadius: 4 }} />
            </div>
          ))}
        </div>
      ) : savedJobs.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Bookmark style={{ width: 64, height: 64 }} />}
            title="No saved jobs yet"
            text="Browse jobs and click the bookmark icon to save them for later."
            action={<Link to="/jobs"><Button>Browse Jobs</Button></Link>}
          />
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {savedJobs.map(s => (
            <SavedJobCard key={s.id} savedJob={s} onUnsave={handleUnsave} />
          ))}
        </div>
      )}
    </div>
  );
}