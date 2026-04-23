import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import {
  Briefcase, Users, CheckCircle, TrendingUp, Bell, Plus,
  FileText, BarChart3, Settings, ChevronRight, Clock, UserCheck
} from 'lucide-react';

export default function RecruiterDashboard() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const mockAnalytics = { total_jobs: 4, active_jobs: 3, total_applications: 12, shortlisted: 5, hired: 2 };
    const mockJobs = [
      { id: 1, title: 'Senior React Developer', company: 'My Company', location: 'Bangalore', job_type: 'full-time', is_active: true, created_at: new Date().toISOString() },
      { id: 2, title: 'Backend Python Engineer', company: 'My Company', location: 'Remote', job_type: 'full-time', is_active: true, created_at: new Date().toISOString() },
      { id: 3, title: 'DevOps Engineer', company: 'My Company', location: 'Mumbai', job_type: 'contract', is_active: false, created_at: new Date().toISOString() },
    ];
    const mockApps = [
      { id: 1, candidate: { first_name: 'Priya', last_name: 'Sharma', email: 'priya@demo.com' }, job: { title: 'Senior React Developer' }, status: 'shortlisted', applied_at: new Date(Date.now() - 86400000).toISOString() },
      { id: 2, candidate: { first_name: 'Rahul', last_name: 'Verma', email: 'rahul@demo.com' }, job: { title: 'Backend Python Engineer' }, status: 'applied', applied_at: new Date(Date.now() - 86400000 * 2).toISOString() },
      { id: 3, candidate: { first_name: 'Anita', last_name: 'Patel', email: 'anita@demo.com' }, job: { title: 'DevOps Engineer' }, status: 'hired', applied_at: new Date(Date.now() - 86400000 * 5).toISOString() },
    ];

    try {
      const [analyticsRes, jobsRes, appsRes] = await Promise.allSettled([
        axios.get('/analytics/recruiter'),
        axios.get('/jobs?limit=3'),
        axios.get('/applications/recruiter'),
      ]);

      setAnalytics(analyticsRes.status === 'fulfilled' ? analyticsRes.value.data : mockAnalytics);
      setJobs(jobsRes.status === 'fulfilled' ? jobsRes.value.data : mockJobs);
      setApplications((appsRes.status === 'fulfilled' ? appsRes.value.data : mockApps).slice(0, 5));
    } catch (error) {
      console.error('Recruiter dashboard error:', error);
      setAnalytics(mockAnalytics);
      setJobs(mockJobs);
      setApplications(mockApps.slice(0, 5));
    } finally {
      setLoading(false);
    }
  };


  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FB]">
      {/* Top Header Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Recruiter Dashboard</h1>
          <div className="flex items-center gap-4">
            <Link
              to="/post-job"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Plus size={18} />
              Post Job
            </Link>
            <button className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <Bell size={20} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">Hello, {user?.first_name}!</p>
                <p className="text-xs text-gray-500">Recruiter</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
                {user?.first_name?.[0]}{user?.last_name?.[0]}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6 max-w-7xl mx-auto">
        {/* Stats Row - 4 KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <StatCard
            icon={<Briefcase size={20} />}
            iconBg="bg-blue-100"
            iconColor="text-blue-600"
            label="Total Jobs Posted"
            value={analytics?.total_jobs || 0}
            delta={`${analytics?.active_jobs || 0} active`}
            deltaColor="text-blue-600"
          />
          <StatCard
            icon={<Users size={20} />}
            iconBg="bg-amber-100"
            iconColor="text-amber-600"
            label="Total Applications"
            value={analytics?.total_applications || 0}
            delta="View all →"
            deltaColor="text-amber-600"
          />
          <StatCard
            icon={<CheckCircle size={20} />}
            iconBg="bg-green-100"
            iconColor="text-green-600"
            label="Shortlisted"
            value={analytics?.shortlisted || 0}
            delta={`${analytics?.shortlisted || 0} candidates`}
            deltaColor="text-green-600"
          />
          <StatCard
            icon={<UserCheck size={20} />}
            iconBg="bg-purple-100"
            iconColor="text-purple-600"
            label="Hired"
            value={analytics?.hired || 0}
            delta="This month"
            deltaColor="text-purple-600"
          />
        </div>

        {/* Active Job Listings */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Active Job Listings</h2>
            <Link to="/post-job" className="text-sm font-medium text-blue-600 hover:text-blue-700 flex items-center gap-1">
              Post New Job <ChevronRight size={16} />
            </Link>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {jobs.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
                <Briefcase className="mx-auto text-gray-400 mb-3" size={48} />
                <p className="text-gray-600 mb-4">No jobs posted yet</p>
                <Link
                  to="/post-job"
                  className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Post Your First Job
                </Link>
              </div>
            ) : (
              jobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))
            )}
          </div>
        </section>

        {/* Quick Actions */}
        <section className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickActionCard
              to="/post-job"
              icon={<Plus size={24} />}
              iconBg="bg-blue-100"
              iconColor="text-blue-600"
              label="Post New Job"
            />
            <QuickActionCard
              to="/applications"
              icon={<FileText size={24} />}
              iconBg="bg-amber-100"
              iconColor="text-amber-600"
              label="View Applications"
            />
            <QuickActionCard
              to="/candidates"
              icon={<Users size={24} />}
              iconBg="bg-green-100"
              iconColor="text-green-600"
              label="Browse Candidates"
            />
            <QuickActionCard
              to="/analytics"
              icon={<BarChart3 size={24} />}
              iconBg="bg-purple-100"
              iconColor="text-purple-600"
              label="View Analytics"
            />
          </div>
        </section>

        {/* Recent Applications */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Applications</h2>
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            {applications.length === 0 ? (
              <div className="p-12 text-center">
                <Users className="mx-auto text-gray-400 mb-3" size={48} />
                <p className="text-gray-600 mb-4">No applications yet</p>
                <Link
                  to="/post-job"
                  className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Post a Job
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Candidate</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Title</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {applications.map((app) => (
                      <tr key={app.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-xs font-semibold">
                              {app.candidate?.first_name?.[0]}{app.candidate?.last_name?.[0]}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {app.candidate?.first_name} {app.candidate?.last_name}
                              </div>
                              <div className="text-xs text-gray-500">{app.candidate?.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">{app.job?.title || 'Job Title'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <StatusBadge status={app.status} />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                          {new Date(app.applied_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                          <Link to={`/applications`} className="text-blue-600 hover:text-blue-700 font-medium">
                            Review
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

// Stat Card Component
function StatCard({ icon, iconBg, iconColor, label, value, delta, deltaColor }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start gap-4">
        <div className={`w-10 h-10 rounded-lg ${iconBg} ${iconColor} flex items-center justify-center flex-shrink-0`}>
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-600 mb-1">{label}</p>
          <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
          <p className={`text-xs font-medium ${deltaColor}`}>{delta}</p>
        </div>
      </div>
    </div>
  );
}

// Job Card Component
function JobCard({ job }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:border-blue-300 hover:shadow-md transition-all">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="text-base font-semibold text-gray-900 mb-1">{job.title}</h3>
          <p className="text-sm text-gray-600">{job.company}</p>
        </div>
        <span className={`px-3 py-1 rounded-full text-xs font-medium ${job.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>
          {job.is_active ? 'Active' : 'Inactive'}
        </span>
      </div>
      
      <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
        <span>📍 {job.location}</span>
        <span>💼 {job.job_type}</span>
        <span>📅 {new Date(job.created_at).toLocaleDateString()}</span>
      </div>
      
      <div className="flex items-center gap-2">
        <Link
          to={`/jobs/${job.id}`}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          View Details
        </Link>
        <Link
          to={`/applications`}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          View Applications
        </Link>
      </div>
    </div>
  );
}

// Quick Action Card Component
function QuickActionCard({ to, icon, iconBg, iconColor, label }) {
  return (
    <Link
      to={to}
      className="bg-white rounded-xl border border-gray-200 p-6 hover:border-blue-300 hover:shadow-md transition-all group"
    >
      <div className="flex flex-col items-center text-center">
        <div className={`w-12 h-12 rounded-full ${iconBg} ${iconColor} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
      </div>
    </Link>
  );
}

// Status Badge Component
function StatusBadge({ status }) {
  const styles = {
    applied: 'bg-blue-100 text-blue-700',
    shortlisted: 'bg-green-100 text-green-700',
    rejected: 'bg-red-100 text-red-700',
    hired: 'bg-purple-100 text-purple-700'
  };

  const icons = {
    applied: <Clock size={12} />,
    shortlisted: <CheckCircle size={12} />,
    rejected: <CheckCircle size={12} />,
    hired: <UserCheck size={12} />
  };

  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${styles[status] || styles.applied}`}>
      {icons[status]}
      {status}
    </span>
  );
}
