import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FileText, Briefcase, MapPin, Clock, CheckCircle, XCircle, TrendingUp, Calendar, ChevronRight, ArrowRight } from 'lucide-react';
import { Button, StatusBadge, EmptyState, Tabs } from '../components/ui';

const STATUS_TABS = [
  { id: 'all', label: 'All Applications' },
  { id: 'applied', label: 'Applied', count: 0 },
  { id: 'shortlisted', label: 'Shortlisted', count: 0 },
  { id: 'rejected', label: 'Rejected', count: 0 },
  { id: 'hired', label: 'Hired', count: 0 },
];

function ApplicationCard({ application, delay }) {
  const job = application.job || {};
  const daysAgo = application.applied_at
    ? Math.floor((Date.now() - new Date(application.applied_at).getTime()) / 86400000)
    : 0;

  const statusConfig = {
    applied:     { bg: 'bg-blue-50/50', border: 'hover:border-blue-200' },
    shortlisted: { bg: 'bg-yellow-50/50', border: 'hover:border-yellow-200' },
    rejected:    { bg: 'bg-red-50/50', border: 'hover:border-red-200' },
    hired:       { bg: 'bg-green-50/50', border: 'hover:border-green-200' },
  };
  const config = statusConfig[application.status] || statusConfig.applied;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.3 }}
      className={`group block p-6 bg-white border border-gray-100 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.02)] transition-all duration-300 relative overflow-hidden ${config.border}`}
    >
      <div className="absolute top-0 left-0 w-1 h-0 bg-indigo-500 transition-all duration-300 group-hover:h-full"></div>
      
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 border border-transparent group-hover:border-indigo-100 transition-colors ${config.bg}`}>
            <div className="font-black text-xl text-indigo-900/60 group-hover:text-indigo-600 transition-colors uppercase">
              {job?.company?.[0] || '?'}
            </div>
          </div>
          <div>
            <Link to={`/jobs/${application.job_id}`} className="hover:text-indigo-600 transition-colors">
              <h3 className="font-extrabold text-gray-900 text-lg mb-0.5 tracking-tight group-hover:text-indigo-600 transition-colors">
                {job?.title || 'Unknown Role'}
              </h3>
            </Link>
            <p className="text-sm font-semibold text-gray-500">{job?.company}</p>
          </div>
        </div>
        <StatusBadge status={application.status} />
      </div>

      <div className="flex flex-wrap gap-2 text-xs font-semibold mb-5 sm:ml-[4.5rem]">
        {job?.location && (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg border border-gray-100">
            <MapPin size={14} className="text-gray-400" /> {job.location}
          </span>
        )}
        {job?.job_type && (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg border border-gray-100">
            <Briefcase size={14} className="text-gray-400" /> {job.job_type}
          </span>
        )}
        <span className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 text-gray-600 rounded-lg border border-gray-100">
          <Calendar size={14} className="text-gray-400" /> Applied {daysAgo === 0 ? 'today' : `${daysAgo}d ago`}
        </span>
        
        {application.match_score && (
          <span className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg border border-green-100 ml-auto">
            <TrendingUp size={14} /> {application.match_score}% Match
          </span>
        )}
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-50 text-sm font-medium sm:ml-[4.5rem]">
        <span className="text-gray-400 flex items-center gap-1.5 text-xs">
           Recruiter activity hidden
        </span>
        <div className="flex gap-4">
          <Link to={`/jobs/${application.job_id}`} className="text-indigo-600 flex items-center gap-1 hover:gap-2 transition-all font-bold">
            Track Status <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

function StatsBar({ apps, activeTab, setActiveTab }) {
  const counts = {
    applied:     apps.filter(a => a.status === 'applied').length,
    shortlisted: apps.filter(a => a.status === 'shortlisted').length,
    rejected:    apps.filter(a => a.status === 'rejected').length,
    hired:       apps.filter(a => a.status === 'hired').length,
  };

  const statItems = [
    { id: 'applied', label: 'Active Applications', value: counts.applied, gradient: 'from-blue-500 to-indigo-600', shadow: 'shadow-blue-500/20' },
    { id: 'shortlisted', label: 'Shortlisted', value: counts.shortlisted, gradient: 'from-amber-400 to-orange-500', shadow: 'shadow-orange-500/20' },
    { id: 'hired', label: 'Hired', value: counts.hired, gradient: 'from-emerald-400 to-green-600', shadow: 'shadow-green-500/20' },
    { id: 'rejected', label: 'Not Proceeding', value: counts.rejected, gradient: 'from-red-400 to-rose-600', shadow: 'shadow-rose-500/20' },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statItems.map((item, idx) => (
        <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
          onClick={() => setActiveTab(item.id)}
          className={`p-6 rounded-2xl text-white bg-gradient-to-br ${item.gradient} shadow-lg ${item.shadow} relative overflow-hidden group cursor-pointer transition-all duration-300 hover:-translate-y-1 ${activeTab === item.id ? 'ring-4 ring-indigo-500/50 scale-[1.02]' : 'opacity-90 hover:opacity-100 hover:scale-[1.02]'}`}
        >
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
          <div className="relative z-10">
            <div className="text-4xl font-black tracking-tight mb-1">{item.value}</div>
            <div className="text-xs font-bold text-white/80 uppercase tracking-widest">{item.label}</div>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await axios.get('/applications/candidate');
      setApplications(res.data);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const tabs = STATUS_TABS.map(t => ({
    ...t,
    count: t.id === 'all' ? applications.length : applications.filter(a => a.status === t.id).length,
  }));

  const filtered = activeTab === 'all'
    ? applications
    : applications.filter(a => a.status === activeTab);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Application Center</h1>
        <p className="text-gray-500 font-medium mt-1">
          Track, manage, and accelerate your job hunting pipeline.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
           <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <>
          <StatsBar apps={applications} activeTab={activeTab} setActiveTab={setActiveTab} />

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-2 mb-6 overflow-x-auto no-scrollbar">
            <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} />
          </div>

          {filtered.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
               <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-6">
                 <FileText size={32} className="text-indigo-400" />
               </div>
               <h3 className="text-xl font-bold text-gray-900 mb-2">No applications found in this pipeline</h3>
               <p className="text-gray-500 font-medium mb-8">Ready to step up your career? Start applying now.</p>
               <Link to="/jobs">
                 <button className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-colors">
                   Browse Job Directory
                 </button>
               </Link>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((app, idx) => (
                <ApplicationCard key={app.id} application={app} delay={idx * 0.05} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}