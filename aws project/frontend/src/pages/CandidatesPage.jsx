import { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import {
  Users, Search, Download, ChevronDown, ChevronUp,
  Zap, CheckCircle, XCircle, Clock, TrendingUp, Star, Mail
} from 'lucide-react';
import { Button, Card, Badge, StatusBadge, Avatar, SkillTag, EmptyState, Tabs, ProgressBar } from '../components/ui';

function CandidateCard({ application, onUpdateStatus, onRank }) {
  const [expanded, setExpanded] = useState(false);
  const [ranking, setRanking] = useState(null);
  const [rankLoading, setRankLoading] = useState(false);

  const candidate = application.candidate || {};
  const job = application.job || {};

  const getRanking = async () => {
    if (ranking) { setExpanded(e => !e); return; }
    setRankLoading(true);
    try {
      const profile = application.candidate_profile;
      const resumeText = profile?.skills
        ? `${profile.skills.join(' ')} ${profile.experience_years} years`
        : 'candidate profile';

      const res = await axios.post('/rank-candidates', {
        job_description: `${job.title} ${job.description} ${(job.skills || []).join(' ')}`,
        candidates: [{
          name: `${candidate.first_name} ${candidate.last_name}`,
          resume_text: resumeText,
          experience_years: profile?.experience_years || 0,
        }],
      });
      setRanking(res.data.ranked_candidates?.[0]);
      setExpanded(true);
    } catch {
      toast.error('Could not generate AI ranking');
    } finally {
      setRankLoading(false);
    }
  };

  const actions = [
    { status: 'shortlisted', label: 'Shortlist', icon: <CheckCircle size={14} />, variant: 'success' },
    { status: 'rejected', label: 'Reject', icon: <XCircle size={14} />, variant: 'danger' },
  ];

  return (
    <div className="card animate-fadeIn">
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1rem' }}>
        <Avatar name={`${candidate.first_name} ${candidate.last_name}`} size="lg" />

        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', align: 'center', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
            <h3 style={{ fontWeight: 700, color: 'var(--gray-900)', fontSize: '1rem' }}>
              {candidate.first_name} {candidate.last_name}
            </h3>
            <StatusBadge status={application.status} />
          </div>
          <p style={{ fontSize: '0.8125rem', color: 'var(--gray-500)', marginBottom: '0.625rem' }}>{candidate.email}</p>

          {/* Skills preview */}
          {application.candidate_profile?.skills?.length > 0 && (
            <div className="job-skills" style={{ marginBottom: '0.75rem' }}>
              {application.candidate_profile.skills.slice(0, 6).map(s => {
                const matches = job.skills?.includes(s.toLowerCase()) || job.skills?.find(js => js.toLowerCase() === s.toLowerCase());
                return <SkillTag key={s} skill={s} matched={!!matches} />;
              })}
            </div>
          )}

          {/* AI ranking results */}
          {expanded && ranking && (
            <div style={{ padding: '1rem', background: 'var(--gray-50)', borderRadius: 'var(--radius)', marginBottom: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '0.75rem' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--primary-600)' }}>{ranking.overall_score}%</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', fontWeight: 600 }}>OVERALL</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--green-500)' }}>{ranking.skill_match}%</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', fontWeight: 600 }}>SKILLS</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--yellow-500)' }}>{ranking.experience_relevance}%</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', fontWeight: 600 }}>EXPERIENCE</div>
                </div>
              </div>
              <ProgressBar value={ranking.overall_score} color="auto" showLabel height={6} />
            </div>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem', paddingTop: '0.75rem', borderTop: '1px solid var(--gray-100)' }}>
        <Button size="sm" variant="secondary" loading={rankLoading} onClick={getRanking}
          icon={<Zap size={14} />} iconRight={expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}>
          AI Score
        </Button>
        {application.candidate_profile?.resume_url && (
          <a href={`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}${application.candidate_profile.resume_url}`} download>
            <Button size="sm" variant="secondary" icon={<Download size={14} />}>Resume</Button>
          </a>
        )}
        <Button size="sm" variant="ghost" icon={<Mail size={14} />}>Message</Button>
        {application.status === 'applied' && actions.map(a => (
          <Button key={a.status} size="sm" variant={a.variant} icon={a.icon}
            onClick={() => onUpdateStatus(application.id, a.status)}>
            {a.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

export default function CandidatesPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => { fetchApplications(); }, []);

  const fetchApplications = async () => {
    try {
      const res = await axios.get('/applications/recruiter');
      setApplications(res.data);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (appId, status) => {
    try {
      await axios.put(`/applications/${appId}`, { status });
      setApplications(prev => prev.map(a => a.id === appId ? { ...a, status } : a));
      toast.success(`Application ${status}!`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const tabs = [
    { id: 'all', label: 'All', count: applications.length },
    { id: 'applied', label: 'New', count: applications.filter(a => a.status === 'applied').length },
    { id: 'shortlisted', label: 'Shortlisted', count: applications.filter(a => a.status === 'shortlisted').length },
    { id: 'rejected', label: 'Rejected', count: applications.filter(a => a.status === 'rejected').length },
  ];

  const filtered = applications
    .filter(a => activeTab === 'all' || a.status === activeTab)
    .filter(a => {
      if (!searchQuery) return true;
      const name = `${a.candidate?.first_name} ${a.candidate?.last_name}`.toLowerCase();
      return name.includes(searchQuery.toLowerCase()) || a.candidate?.email?.includes(searchQuery.toLowerCase());
    });

  // Funnel stats
  const funnelStats = [
    { label: 'Total Applied', value: applications.length, color: 'var(--primary-500)' },
    { label: 'Shortlisted', value: applications.filter(a => a.status === 'shortlisted').length, color: 'var(--yellow-500)' },
    { label: 'Rejected', value: applications.filter(a => a.status === 'rejected').length, color: 'var(--red-500)' },
    { label: 'Hired', value: applications.filter(a => a.status === 'hired').length, color: 'var(--green-500)' },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
          Applicants
        </h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>Manage and AI-rank all candidates who applied to your jobs</p>
      </div>

      {/* Funnel Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
        {funnelStats.map(s => (
          <div key={s.label} className="stat-card">
            <div className="stat-card-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-card-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} />
        <div style={{ marginLeft: 'auto', position: 'relative' }}>
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search candidates..."
            className="input"
            style={{ paddingLeft: '2.25rem', width: 220, fontSize: '0.875rem' }}
          />
          <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {[1, 2, 3].map(i => (
            <div key={i} className="card" style={{ display: 'flex', gap: '1rem' }}>
              <div className="skeleton" style={{ width: 48, height: 48, borderRadius: '50%' }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div className="skeleton" style={{ height: '1rem', width: '40%', borderRadius: 4 }} />
                <div className="skeleton" style={{ height: '1.5rem', width: '70%', borderRadius: 4 }} />
              </div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Users style={{ width: 64, height: 64 }} />}
            title="No candidates found"
            text="Post jobs to start receiving applications from qualified candidates."
          />
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {filtered.map(app => (
            <CandidateCard
              key={app.id}
              application={app}
              onUpdateStatus={handleUpdateStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
}