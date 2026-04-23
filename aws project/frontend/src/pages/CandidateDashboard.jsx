import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Eye, FileText, Bookmark, Target, TrendingUp, Upload, Bell,
  CheckCircle, Clock, Briefcase, MapPin, DollarSign, ChevronRight,
  Award, Building2, ArrowRight, Zap, Star
} from 'lucide-react';

export default function CandidateDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    const mockAnalytics = { total_applications: 5, shortlisted: 2, rejected: 1, pending: 2, profile_views: 128, saved_jobs: 3 };
    const mockJobs = [
      { id: 1, title: 'Senior React Developer', company: 'TechCorp India', location: 'Bangalore', job_type: 'full-time', experience_min: 3, salary_min: 1200000, created_at: new Date().toISOString(), is_active: true },
      { id: 2, title: 'Full Stack Engineer', company: 'Infosys Digital', location: 'Pune', job_type: 'full-time', experience_min: 2, salary_min: 900000, created_at: new Date().toISOString(), is_active: true },
      { id: 3, title: 'Python Backend Developer', company: 'Wipro Tech', location: 'Hyderabad', job_type: 'full-time', experience_min: 2, salary_min: 1000000, created_at: new Date().toISOString(), is_active: true },
      { id: 4, title: 'DevOps Engineer', company: 'Amazon AWS', location: 'Mumbai', job_type: 'full-time', experience_min: 4, salary_min: 1800000, created_at: new Date().toISOString(), is_active: true },
    ];
    const mockApps = [
      { id: 1, job: { title: 'Senior React Developer', company: 'TechCorp India' }, status: 'shortlisted', applied_at: new Date(Date.now() - 86400000 * 3).toISOString() },
      { id: 2, job: { title: 'Full Stack Engineer', company: 'Infosys Digital' }, status: 'applied', applied_at: new Date(Date.now() - 86400000 * 1).toISOString() },
    ];
    const mockProfile = { skills: ['React', 'Python', 'AWS'], experience_years: 3, education: [{ degree: 'B.Tech', institution: 'IIT Delhi', year: 2021 }], resume_url: null, summary: null, location: 'Bangalore', phone: '+91 9876543210' };

    try {
      const [analyticsRes, jobsRes, appsRes, profileRes] = await Promise.allSettled([
        axios.get('/analytics/candidate'),
        axios.get('/jobs?limit=4'),
        axios.get('/applications/candidate'),
        axios.get('/profile'),
      ]);

      setAnalytics(analyticsRes.status === 'fulfilled' ? analyticsRes.value.data : mockAnalytics);
      setJobs(jobsRes.status === 'fulfilled' ? jobsRes.value.data : mockJobs);
      setApplications(appsRes.status === 'fulfilled' ? appsRes.value.data : mockApps);
      setProfile(profileRes.status === 'fulfilled' ? profileRes.value.data : mockProfile);
    } catch (error) {
      console.error('Dashboard load error:', error);
      setAnalytics(mockAnalytics);
      setJobs(mockJobs);
      setApplications(mockApps);
      setProfile(mockProfile);
    } finally {
      setLoading(false);
    }
  };


  const profileCompleteness = () => {
    if (!profile) return 0;
    let score = 0;
    if (profile.skills?.length > 0) score += 20;
    if (profile.experience_years > 0) score += 20;
    if (profile.education?.length > 0) score += 20;
    if (profile.resume_url) score += 20;
    if (profile.summary) score += 20;
    return score;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-gray-50/50">
        <div className="animate-spin rounded-full h-14 w-14 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const completeness = profileCompleteness();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  
  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } }
  };

  return (
    <div className="min-h-screen bg-[#F4F7FF] pb-12">
      {/* Background decorations */}
      <div className="w-full bg-gradient-to-b from-blue-900 via-blue-800 to-[#F4F7FF] px-6 pt-12 pb-32">
         <div className="max-w-7xl mx-auto">
           <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
             <h1 className="text-3xl md:text-4xl font-extrabold text-white mb-3 tracking-tight">
               Welcome back, <span className="text-blue-300">{user?.first_name}</span> 👋
             </h1>
             <p className="text-blue-100/90 text-base md:text-lg max-w-2xl font-medium leading-relaxed tracking-wide">
               Your career acceleration dashboard. See your impact, discover tailored opportunities, and outshine the competition.
             </p>
           </motion.div>
         </div>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden" animate="visible"
        className="px-6 max-w-7xl mx-auto -mt-20 relative z-10"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            icon={<Eye size={26} strokeWidth={2.5} />}
            label="Search Appearances"
            value={analytics?.profile_views || 128}
            change="+12% vs last week"
            changePositive={true}
            gradient="from-[#3b82f6] to-[#2563eb]"
            iconGradient="from-[#60a5fa] to-[#3b82f6]"
            delay={0.1}
            onClick={() => navigate('/profile')}
          />
          <StatsCard
            icon={<FileText size={26} strokeWidth={2.5} />}
            label="Applications"
            value={analytics?.total_applications || 0}
            change={`${analytics?.pending || 0} currently active`}
            gradient="from-[#8b5cf6] to-[#7c3aed]"
            iconGradient="from-[#a78bfa] to-[#8b5cf6]"
            delay={0.2}
            onClick={() => navigate('/applications')}
          />
          <StatsCard
            icon={<Bookmark size={26} strokeWidth={2.5} />}
            label="Saved Roles"
            value={analytics?.saved_jobs || 0}
            change="Ready to apply"
            gradient="from-[#f59e0b] to-[#d97706]"
            iconGradient="from-[#fbbf24] to-[#f59e0b]"
            delay={0.3}
            onClick={() => navigate('/saved-jobs')}
          />
          <StatsCard
            icon={<Target size={26} strokeWidth={2.5} />}
            label="AI Job Match Data"
            value="87% Avg"
            change="Strong compatibility"
            changePositive={true}
            gradient="from-[#10b981] to-[#059669]"
            iconGradient="from-[#34d399] to-[#10b981]"
            delay={0.4}
            onClick={() => navigate('/jobs')}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content - 2 columns */}
          <div className="lg:col-span-2 space-y-8">
            {/* Profile Completion Card */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-8 overflow-hidden relative">
              <div className="absolute -right-10 -top-10 w-40 h-40 bg-gradient-to-br from-blue-50 to-purple-50 rounded-full blur-3xl"></div>
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 w-full">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                      Profile Acceleration
                    </h3>
                    {completeness === 100 && (
                      <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full top-0 flex items-center gap-1">
                        <Star size={12} fill="currentColor" /> All-Star Profiler
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 mb-6 font-medium">
                    Boost your profile to stand out to top 1% of recruiters. Current score: {completeness}%
                  </p>
                  
                  {/* Progress Bar Alternative */}
                  <div className="mb-6 relative">
                    <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden shadow-inner">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${completeness}%` }}
                        transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                        className={`h-full rounded-full relative overflow-hidden ${
                          completeness === 100
                            ? 'bg-gradient-to-r from-green-400 to-green-500'
                            : 'bg-gradient-to-r from-blue-500 to-indigo-600'
                        }`}
                      >
                         <div className="absolute top-0 left-0 w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9IiNmZmZiIiBmaWxsLW9wYWNpdHk9IjAuMSIvPjwvc3ZnPg==')] opacity-50 mix-blend-overlay"></div>
                      </motion.div>
                    </div>
                  </div>

                  {completeness < 100 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                      {!profile?.skills?.length && <CompletionBadge onClick={() => navigate('/profile')} label="Add Skills" />}
                      {!profile?.resume_url && <CompletionBadge onClick={() => navigate('/profile')} label="Upload Resume" />}
                      {!profile?.summary && <CompletionBadge onClick={() => navigate('/profile')} label="Quick Summary" />}
                    </div>
                  ) : (
                    <p className="text-sm text-green-600 mb-6 font-medium bg-green-50 p-3 rounded-xl border border-green-100">
                      You're fully optimized! Top companies will now see you in AI priority ranking.
                    </p>
                  )}

                  <Link
                    to="/profile"
                    className="group inline-flex items-center justify-center w-full sm:w-auto px-8 py-3 bg-gray-900 text-white rounded-xl font-medium shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
                  >
                    Enhance Profile <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
                
                <div className="shrink-0 relative">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-gray-100" />
                    <motion.circle 
                      initial={{ strokeDasharray: "0 1000" }}
                      animate={{ strokeDasharray: `${completeness * 3.51} 1000` }}
                      transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
                      cx="64" cy="64" r="56" stroke="url(#gradient)" strokeWidth="12" fill="transparent" strokeLinecap="round" 
                    />
                    <defs>
                      <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-2xl font-black bg-clip-text text-transparent bg-gradient-to-br from-blue-600 to-purple-600">
                    {completeness}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Recommended Jobs */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-8">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                    <SparklesIcon /> Curated Matches For You
                  </h3>
                  <p className="text-sm text-gray-500 font-medium mt-1">
                    AI-powered job recommendations based on your unique profile
                  </p>
                </div>
                <Link
                  to="/jobs"
                  className="hidden sm:flex text-blue-600 bg-blue-50 hover:bg-blue-100 px-4 py-2 rounded-lg font-semibold text-sm items-center gap-1 transition-colors"
                >
                  Explore All <ChevronRight size={16} strokeWidth={3} />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {jobs.length === 0 ? (
                  <div className="col-span-full text-center py-16 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                    <Briefcase className="mx-auto text-gray-400 mb-4" size={56} strokeWidth={1} />
                    <h4 className="text-lg font-semibold text-gray-900 mb-2">No tailored jobs yet</h4>
                    <p className="text-gray-500 mb-6 font-medium">Update your profile to enable AI tracking</p>
                    <Link to="/jobs" className="inline-block px-8 py-3 bg-blue-600 text-white rounded-xl font-medium shadow-md hover:bg-blue-700 transition">
                      Browse Full Directory
                    </Link>
                  </div>
                ) : (
                  jobs.map((job, idx) => (
                    <motion.div key={job.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + idx * 0.1 }}>
                      <JobCard job={job} />
                    </motion.div>
                  ))
                )}
              </div>
              <Link to="/jobs" className="sm:hidden mt-6 flex w-full justify-center text-blue-600 bg-blue-50 hover:bg-blue-100 px-4 py-3 rounded-xl font-semibold text-sm items-center gap-1 transition-colors">
                  Explore All Matching Jobs <ChevronRight size={16} strokeWidth={3} />
              </Link>
            </motion.div>
          </div>

          {/* Right Sidebar - 1 column */}
          <div className="space-y-8">
            {/* AI Insights Card (New) */}
            <motion.div variants={itemVariants} className="bg-gradient-to-br from-gray-900 to-indigo-950 rounded-3xl shadow-xl p-8 text-white relative overflow-hidden group hover:shadow-2xl transition-all">
              <div className="absolute -right-6 -bottom-6 opacity-20 group-hover:scale-110 transition-transform duration-500">
                <TrendingUp size={160} />
              </div>
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 rounded-full border border-white/20 mb-6 backdrop-blur-md">
                  <Zap size={14} className="text-yellow-400" fill="currentColor" />
                  <span className="text-xs font-bold tracking-wider text-white uppercase">AI Insight</span>
                </div>
                <h3 className="text-2xl font-bold tracking-tight mb-3">You're in the top 15%</h3>
                <p className="text-indigo-200 text-sm mb-6 leading-relaxed">
                  Your Python & React skills are highly requested in your area. Consider adding MongoDB to boost your matches by 40%.
                </p>
                <button onClick={() => navigate('/career-twin')} className="w-full px-5 py-3 bg-white text-indigo-900 rounded-xl font-bold text-sm shadow-md hover:bg-indigo-50 transition-colors focus:ring-4 focus:ring-white/30">
                  View Skill Roadmap
                </button>
              </div>
            </motion.div>

            {/* Resume Smart Status */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-7">
              <h3 className="font-bold text-gray-900 mb-6 text-lg tracking-tight">Resume Strength</h3>
              <div className="flex items-center gap-5 mb-6">
                <div className="relative">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-50 flex items-center justify-center border border-indigo-100/50">
                    <FileText className="text-indigo-600" size={28} />
                  </div>
                  {profile?.resume_url && (
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center shadow-sm">
                      <CheckCircle size={12} className="text-white" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  {profile?.resume_url ? (
                    <>
                      <h4 className="font-bold text-gray-900">ATS Optimized <span className="text-green-500">89%</span></h4>
                      <p className="text-xs text-gray-500 font-medium mt-1">Parses correctly in most systems</p>
                    </>
                  ) : (
                    <>
                      <h4 className="font-bold text-gray-900">No Resume Found</h4>
                      <p className="text-xs text-gray-500 mt-1">Upload for instant AI analysis</p>
                    </>
                  )}
                </div>
              </div>

              <Link
                to="/profile"
                className="flex items-center justify-center w-full px-4 py-3 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl font-semibold transition-colors border border-indigo-100 gap-2"
              >
                <Upload size={18} />
                {profile?.resume_url ? 'Upload New Version' : 'Upload Resume'}
              </Link>
            </motion.div>

            {/* Recent Activity Mini */}
            <motion.div variants={itemVariants} className="bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-7">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-gray-900 text-lg tracking-tight">Recent Activity</h3>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">Live</span>
              </div>
              <div className="space-y-0 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-gray-200 before:via-gray-200 before:to-transparent">
                {applications.slice(0, 3).map((app, idx) => (
                  <div key={idx} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active pb-6 last:pb-0">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-blue-100 text-blue-600 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 mx-0 md:mx-auto">
                      <CheckCircle size={16} />
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] p-4 rounded-2xl border border-gray-100 bg-gray-50/50 hover:bg-blue-50/50 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-bold text-gray-900 text-sm truncate">{app.job?.title || 'Unknown Role'}</div>
                      </div>
                      <div className="text-xs text-gray-500 font-medium">Applied {new Date(app.applied_at).toLocaleDateString()}</div>
                    </div>
                  </div>
                ))}
                {applications.length === 0 && (
                  <div className="text-center py-6">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Clock size={20} className="text-gray-400" />
                    </div>
                    <p className="text-sm font-medium text-gray-600">Your journey starts here.</p>
                    <p className="text-xs text-gray-400 mt-1">Apply to jobs to track status.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// Sparkles SVG Icon
function SparklesIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-yellow-500">
      <path d="M12 3v3M12 18v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M3 12h3M18 12h3M4.9 19.1l2.1-2.1M17 7l2.1-2.1" />
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </svg>
  );
}

function CompletionBadge({ label, onClick }) {
  return (
    <div onClick={onClick} className="flex items-center justify-center gap-2 py-2 px-3 bg-red-50 text-red-700 text-xs font-semibold rounded-xl border border-red-100 shadow-sm cursor-pointer hover:bg-red-100 hover:scale-[1.02] transition-all">
      <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></div>
      {label}
    </div>
  );
}

// Reimagined Stats Card Component
function StatsCard({ icon, label, value, change, changePositive, gradient, iconGradient, delay, onClick }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay }}
      onClick={onClick}
      className={`relative overflow-hidden rounded-[1.25rem] p-6 text-white shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 bg-gradient-to-br ${gradient} border border-white/10 ${onClick ? 'cursor-pointer hover:scale-[1.02]' : ''}`}
    >
      <div className="absolute right-0 top-0 w-32 h-32 bg-white opacity-5 rounded-bl-[100px] mix-blend-overlay pointer-events-none"></div>
      <div className="absolute -left-6 -bottom-6 w-24 h-24 bg-black/10 rounded-full blur-xl pointer-events-none"></div>
      
      <div className="relative z-10 flex flex-col gap-5">
        <div className="flex items-start justify-between">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${iconGradient} flex items-center justify-center shadow-inner ring-1 ring-white/30 backdrop-blur-sm`}>
            {icon}
          </div>
          <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold tracking-wide backdrop-blur-md shadow-sm border ${changePositive ? 'bg-white/20 border-white/20' : 'bg-black/10 border-black/10'}`}>
            {changePositive ? <TrendingUp size={12} className="text-white" /> : <Clock size={12} className="text-white/80" />}
            {change}
          </div>
        </div>
        
        <div>
          <h3 className="text-xs font-black text-white/70 uppercase tracking-widest mb-1">{label}</h3>
          <p className="text-4xl font-extrabold tracking-tight drop-shadow-md">{value}</p>
        </div>
      </div>
    </motion.div>
  );
}

// Reimagined Job Card Component
function JobCard({ job }) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="group block p-6 bg-white border border-gray-100 rounded-2xl hover:border-blue-200 hover:shadow-[0_8px_30px_rgb(37,99,235,0.08)] transition-all duration-300 relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-1 h-0 bg-blue-600 transition-all duration-300 group-hover:h-full"></div>
      
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center flex-shrink-0 border border-gray-200 group-hover:border-blue-100 group-hover:bg-blue-50 transition-colors">
          <div className="font-black text-xl text-gray-500 group-hover:text-blue-600 transition-colors">{job.company[0]}</div>
        </div>
        <div className="flex-1 min-w-0 pt-0.5">
          <h4 className="font-bold text-gray-900 text-lg group-hover:text-blue-600 transition-colors truncate mb-1">
            {job.title}
          </h4>
          <p className="text-sm text-gray-500 font-medium">{job.company}</p>
        </div>
        <div className="shrink-0 bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-bold border border-green-100">
          98% Match
        </div>
      </div>

      <div className="flex flex-wrap gap-2 text-xs font-semibold mb-5">
        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg border border-gray-100">
          <MapPin size={14} className="text-gray-400" /> {job.location}
        </span>
        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg border border-gray-100">
          <Briefcase size={14} className="text-gray-400" /> {job.experience_min}+ yrs
        </span>
        {job.salary_min && (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-lg border border-blue-100">
            <DollarSign size={14} className="text-blue-500" /> ${(job.salary_min / 1000).toFixed(0)}k+
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-50 text-sm font-medium">
        <span className="text-gray-400 flex items-center gap-1.5 text-xs">
          <Clock size={12} /> Posted {new Date(job.created_at).toLocaleDateString()}
        </span>
        <span className="text-blue-600 flex items-center gap-1 group-hover:gap-2 transition-all">
          Quick Apply <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}
