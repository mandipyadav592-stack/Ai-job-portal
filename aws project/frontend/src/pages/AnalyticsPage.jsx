import { useState, useEffect } from 'react';
import axios from 'axios';
import { BarChart3, TrendingUp, Users, Eye, FileText, CheckCircle } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';
import { Card, StatCard, ProgressBar } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';

// Candidate analytics data (demo)
const candidateData = {
  profileViews: [
    { day: 'Mon', views: 12 }, { day: 'Tue', views: 18 }, { day: 'Wed', views: 9 },
    { day: 'Thu', views: 24 }, { day: 'Fri', views: 31 }, { day: 'Sat', views: 16 }, { day: 'Sun', views: 8 },
  ],
  matchScoreHistory: [
    { date: 'Jan', score: 45 }, { date: 'Feb', score: 52 }, { date: 'Mar', score: 61 },
    { date: 'Apr', score: 74 }, { date: 'May', score: 81 }, { date: 'Jun', score: 88 },
  ],
  skillsPopularity: [
    { skill: 'React', demand: 92 }, { skill: 'Python', demand: 88 }, { skill: 'SQL', demand: 85 },
    { skill: 'AWS', demand: 79 }, { skill: 'Node.js', demand: 76 },
  ],
  applicationTrend: [
    { week: 'W1', applied: 3, shortlisted: 1 }, { week: 'W2', applied: 5, shortlisted: 2 },
    { week: 'W3', applied: 4, shortlisted: 1 }, { week: 'W4', applied: 7, shortlisted: 3 },
  ],
};

const recruiterData = {
  applicantsPerJob: [
    { job: 'React Dev', applicants: 45 }, { job: 'Data Sci', applicants: 38 },
    { job: 'PM', applicants: 62 }, { job: 'DevOps', applicants: 29 },
  ],
  hiringFunnel: [
    { name: 'Applied', value: 174, color: '#3b82f6' },
    { name: 'Shortlisted', value: 52, color: '#f59e0b' },
    { name: 'Interviewed', value: 23, color: '#8b5cf6' },
    { name: 'Hired', value: 8, color: '#22c55e' },
  ],
  monthlyHires: [
    { month: 'Jan', hires: 2 }, { month: 'Feb', hires: 3 }, { month: 'Mar', hires: 1 },
    { month: 'Apr', hires: 4 }, { month: 'May', hires: 2 }, { month: 'Jun', hires: 3 },
  ],
};

function FallbackChart({ data, labelKey, valueKey, color = '#3b82f6', height = 160 }) {
  const max = Math.max(...data.map(d => d[valueKey]));
  return (
    <div style={{ height, display: 'flex', alignItems: 'flex-end', gap: '0.375rem', padding: '0 0.5rem' }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
          <div style={{
            width: '100%', background: color, opacity: 0.8,
            borderRadius: '3px 3px 0 0',
            height: `${(d[valueKey] / max) * (height - 24)}px`,
            transition: 'height 0.5s ease',
          }} />
          <span style={{ fontSize: '0.65rem', color: 'var(--gray-400)', whiteSpace: 'nowrap' }}>{d[labelKey]}</span>
        </div>
      ))}
    </div>
  );
}

function ChartWrapper({ title, subtitle, children, height = 220 }) {
  return (
    <Card title={title} subtitle={subtitle}>
      <div style={{ height }}>
        {ResponsiveContainer ? children : <div style={{ height: '100%' }}>{children}</div>}
      </div>
    </Card>
  );
}

function CandidateAnalytics({ applications }) {
  const stats = {
    applied: applications.filter(a => a.status === 'applied').length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
  };
  const conversionRate = applications.length > 0
    ? Math.round((stats.shortlisted / applications.length) * 100) : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem' }}>
        <StatCard icon={<FileText size={22} />} value={applications.length} label="Total Applied" color="blue" trend="+3 this week" trendUp />
        <StatCard icon={<TrendingUp size={22} />} value={stats.shortlisted} label="Shortlisted" color="yellow" trend={`${conversionRate}% rate`} trendUp />
        <StatCard icon={<Eye size={22} />} value="128" label="Profile Views" color="purple" trend="+22%" trendUp />
        <StatCard icon={<CheckCircle size={22} />} value="74" label="Avg Match Score" color="green" trend="+11 pts" trendUp />
      </div>

      {/* Profile Views */}
      <Card title="Profile Views (Last 7 Days)" subtitle="How many recruiters viewed your profile">
        {ResponsiveContainer ? (
          <div style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={candidateData.profileViews}>
                <defs>
                  <linearGradient id="cv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: 'var(--gray-400)' }} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--gray-400)' }} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={2} fill="url(#cv)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <FallbackChart data={candidateData.profileViews} labelKey="day" valueKey="views" color="#3b82f6" height={200} />
        )}
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        <Card title="Match Score Trend">
          {ResponsiveContainer ? (
            <div style={{ height: 200 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={candidateData.matchScoreHistory}>
                  <defs>
                    <linearGradient id="cs" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--gray-400)' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--gray-400)' }} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  <Area type="monotone" dataKey="score" stroke="#22c55e" strokeWidth={2} fill="url(#cs)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <FallbackChart data={candidateData.matchScoreHistory} labelKey="date" valueKey="score" color="#22c55e" height={180} />
          )}
        </Card>

        <Card title="In-Demand Skills" subtitle="Market demand">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', paddingTop: '0.25rem' }}>
            {candidateData.skillsPopularity.map(s => (
              <div key={s.skill}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                  <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-700)' }}>{s.skill}</span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{s.demand}%</span>
                </div>
                <ProgressBar value={s.demand} color={s.demand >= 85 ? 'var(--green-500)' : 'var(--primary-500)'} height={6} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Application Activity">
        {ResponsiveContainer ? (
          <div style={{ height: 200 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={candidateData.applicationTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" />
                <XAxis dataKey="week" tick={{ fontSize: 12, fill: 'var(--gray-400)' }} />
                <YAxis tick={{ fontSize: 12, fill: 'var(--gray-400)' }} />
                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                <Bar dataKey="applied" fill="#3b82f6" radius={[4,4,0,0]} name="Applied" />
                <Bar dataKey="shortlisted" fill="#22c55e" radius={[4,4,0,0]} name="Shortlisted" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <FallbackChart data={candidateData.applicationTrend} labelKey="week" valueKey="applied" color="#3b82f6" height={180} />
        )}
      </Card>
    </div>
  );
}

function RecruiterAnalytics({ applications }) {
  const totalApplicants = 174;
  const hired = 8;
  const conversionRate = Math.round((hired / totalApplicants) * 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem' }}>
        <StatCard icon={<Users size={22} />} value={totalApplicants} label="Total Applicants" color="blue" trend="+28 this month" trendUp />
        <StatCard icon={<FileText size={22} />} value="4" label="Active Jobs" color="purple" />
        <StatCard icon={<CheckCircle size={22} />} value={hired} label="Total Hired" color="green" trend="+3 this month" trendUp />
        <StatCard icon={<TrendingUp size={22} />} value={`${conversionRate}%`} label="Conversion Rate" color="yellow" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem' }}>
        <Card title="Hiring Funnel">
          {PieChart ? (
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={recruiterData.hiringFunnel} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={3} dataKey="value">
                    {recruiterData.hiringFunnel.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
              {recruiterData.hiringFunnel.map(d => (
                <div key={d.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--gray-700)' }}>{d.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{d.value}</span>
                  </div>
                  <ProgressBar value={d.value} max={174} color={d.color} height={6} />
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card title="Applicants per Job">
          {BarChart ? (
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={recruiterData.applicantsPerJob} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-100)" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: 'var(--gray-400)' }} />
                  <YAxis dataKey="job" type="category" tick={{ fontSize: 11, fill: 'var(--gray-400)' }} width={60} />
                  <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="applicants" fill="#3b82f6" radius={[0,4,4,0]} name="Applicants" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <FallbackChart data={recruiterData.applicantsPerJob} labelKey="job" valueKey="applicants" color="#3b82f6" height={200} />
          )}
        </Card>
      </div>
    </div>
  );
}

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const endpoint = user?.role === 'candidate' ? '/applications/candidate' : '/applications/recruiter';
    axios.get(endpoint).then(r => setApplications(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, [user]);

  return (
    <div>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
          Analytics Dashboard
        </h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>
          {user?.role === 'candidate' ? 'Track your job search performance' : 'Monitor your hiring pipeline'}
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem' }}>
          {[1,2,3,4].map(i => <div key={i} className="skeleton" style={{ height: '7rem', borderRadius: 12 }} />)}
        </div>
      ) : user?.role === 'candidate' ? (
        <CandidateAnalytics applications={applications} />
      ) : (
        <RecruiterAnalytics applications={applications} />
      )}

      <style>{`
        @media (max-width: 900px) {
          div[style*="repeat(4,1fr)"] { grid-template-columns: 1fr 1fr !important; }
          div[style*="1fr 1fr"] { grid-template-columns: 1fr !important; }
        }
        @media (max-width: 640px) {
          div[style*="repeat(4,1fr)"] { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}