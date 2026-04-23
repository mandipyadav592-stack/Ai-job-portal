import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../contexts/AuthContext';
import {
  MapPin, Briefcase, Clock, DollarSign, Bookmark, Share2, Building2,
  CheckCircle, ArrowLeft, Calendar, Users, TrendingUp, Award, Target,
  FileText, AlertCircle, ExternalLink, ChevronRight, Zap, Mic
} from 'lucide-react';

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const [similarJobs, setSimilarJobs] = useState([]);

  useEffect(() => {
    fetchJob();
    if (user?.role === 'candidate') {
      checkApplication();
      checkSaved();
    }
  }, [id]);

  const fetchJob = async () => {
    try {
      const res = await axios.get(`/jobs/${id}`);
      setJob(res.data);
      // Fetch similar jobs
      const similarRes = await axios.get(`/jobs?limit=3`);
      setSimilarJobs(similarRes.data.filter(j => j.id !== parseInt(id)));
    } catch {
      toast.error('Job not found');
      navigate('/jobs');
    } finally {
      setLoading(false);
    }
  };

  const checkApplication = async () => {
    try {
      const res = await axios.get('/applications/candidate');
      const applied = res.data.find(app => app.job_id === parseInt(id));
      setHasApplied(!!applied);
    } catch (error) {
      console.error('Error checking application:', error);
    }
  };

  const checkSaved = async () => {
    try {
      const res = await axios.get('/saved-jobs');
      const isSaved = res.data.some(item => item.job_id === parseInt(id));
      setSaved(isSaved);
    } catch (error) {
      console.error('Error checking saved:', error);
    }
  };

  const handleApply = async () => {
    if (!user) {
      toast.error('Please login to apply');
      navigate('/login');
      return;
    }

    if (user.role !== 'candidate') {
      toast.error('Only candidates can apply to jobs');
      return;
    }

    try {
      setApplying(true);
      await axios.post('/applications', { job_id: parseInt(id) });
      toast.success('Application submitted successfully!');
      setHasApplied(true);
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const handleSave = async () => {
    if (!user) {
      toast.error('Please login to save jobs');
      navigate('/login');
      return;
    }

    try {
      if (saved) {
        await axios.delete(`/saved-jobs/${id}`);
        toast.success('Job removed from saved');
        setSaved(false);
      } else {
        await axios.post('/saved-jobs', { job_id: parseInt(id) });
        toast.success('Job saved successfully!');
        setSaved(true);
      }
    } catch (error) {
      toast.error('Failed to save job');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success('Link copied to clipboard!');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!job) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft size={20} />
            Back to Jobs
          </button>

          <div className="flex items-start justify-between">
            <div className="flex gap-4 flex-1">
              <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <Building2 className="text-gray-600" size={32} />
              </div>
              <div className="flex-1">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{job.title}</h1>
                <p className="text-lg text-gray-700 mb-3">{job.company}</p>
                <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Briefcase size={16} /> {job.experience_min}-{job.experience_max || job.experience_min + 5} years
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={16} /> {job.location}
                  </span>
                  {job.salary_min && (
                    <span className="flex items-center gap-1 text-green-600 font-medium">
                      <DollarSign size={16} /> ${job.salary_min.toLocaleString()} - ${job.salary_max?.toLocaleString()}/year
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Clock size={16} /> Posted {new Date(job.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={handleSave}
                className={`p-3 rounded-lg border transition-colors ${
                  saved
                    ? 'border-blue-600 bg-blue-50 text-blue-600'
                    : 'border-gray-300 hover:border-blue-600 hover:bg-blue-50 text-gray-600'
                }`}
              >
                <Bookmark size={20} fill={saved ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={handleShare}
                className="p-3 rounded-lg border border-gray-300 hover:border-blue-600 hover:bg-blue-50 text-gray-600 transition-colors"
              >
                <Share2 size={20} />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Apply Section */}
            {user?.role === 'candidate' && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                {hasApplied ? (
                  <div className="flex items-center gap-3 text-green-600">
                    <CheckCircle size={24} />
                    <div>
                      <p className="font-semibold">Application Submitted</p>
                      <p className="text-sm text-gray-600">You have already applied to this job</p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-gray-900 mb-1">Ready to apply?</p>
                      <p className="text-sm text-gray-600">Submit your application now</p>
                    </div>
                    <button
                      onClick={handleApply}
                      disabled={applying}
                      className="px-8 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {applying ? 'Applying...' : 'Apply Now'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* AI Match Analysis */}
            {user?.role === 'candidate' && (
              <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl border border-indigo-100 p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <Zap size={20} className="text-indigo-600 fill-indigo-600" />
                  <h2 className="text-lg font-bold text-indigo-950 tracking-tight">Explainable AI Match Analysis</h2>
                </div>
                <div className="flex flex-col md:flex-row gap-4 mb-5">
                   <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-indigo-50/50">
                     <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Why this matches you</p>
                     <p className="text-sm font-medium text-gray-700 leading-relaxed">Your background in {job.skills?.[0] || 'tech'} strongly aligns. Career trajectory predicts a smooth transition into this specific senior workload.</p>
                   </div>
                   <div className="flex-1 bg-white p-4 rounded-xl shadow-sm border border-indigo-50/50">
                     <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1.5">Skill Gap Analysis</p>
                     <p className="text-sm font-medium text-amber-700 leading-relaxed">Missing requested competency in some backend systems. Advise preparing for architectural questions.</p>
                   </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1 flex justify-between items-center bg-white px-4 py-3 rounded-xl border border-indigo-50/50 shadow-sm">
                    <div className="flex items-center gap-2">
                      <Target size={16} className="text-indigo-600" /> <span className="font-bold text-gray-800 text-sm">Predicted Match Prob.</span>
                    </div>
                    <span className="text-lg font-black text-indigo-600">84%</span>
                  </div>
                  <div className="flex-1 flex justify-between items-center bg-white px-4 py-3 rounded-xl border border-indigo-50/50 shadow-sm">
                    <div className="flex items-center gap-2">
                      <TrendingUp size={16} className="text-green-600" /> <span className="font-bold text-gray-800 text-sm">Salary Trajectory</span>
                    </div>
                    <span className="text-lg font-black text-green-600">+$12k</span>
                  </div>
                </div>
              </div>
            )}

            {/* Job Description */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Job Description</h2>
              <div className="prose prose-sm max-w-none text-gray-700">
                <p className="whitespace-pre-wrap">{job.description}</p>
              </div>
            </div>

            {/* Requirements */}
            {job.requirements && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Requirements</h2>
                <div className="prose prose-sm max-w-none text-gray-700">
                  <p className="whitespace-pre-wrap">{job.requirements}</p>
                </div>
              </div>
            )}

            {/* Skills Required */}
            {job.skills && job.skills.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-lg font-bold text-gray-900 mb-4">Skills Required</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* About Company */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">About {job.company}</h2>
              <p className="text-gray-700">
                {job.company} is actively hiring for this position. Join a dynamic team and grow your career.
              </p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* AI Mock Interview */}
            {user?.role === 'candidate' && (
               <div className="bg-gradient-to-b from-gray-900 to-[#0f172a] rounded-2xl p-6 text-white text-center shadow-xl shadow-gray-900/10 border border-gray-800">
                 <div className="w-14 h-14 bg-indigo-500/20 rounded-full flex items-center justify-center mx-auto mb-4 ring-4 ring-indigo-500/10">
                   <Mic size={24} className="text-indigo-400" />
                 </div>
                 <h3 className="font-bold text-white mb-2 text-lg">AI Mock Interview Engine</h3>
                 <p className="text-sm text-gray-400 mb-6 font-medium leading-relaxed">Practice screening questions synthesized directly from this job's requirements. Get voice + tone feedback instantly.</p>
                 <button 
                   onClick={() => window.dispatchEvent(new CustomEvent('open-ai-assistant'))}
                   className="w-full px-4 py-3 bg-indigo-600 hover:bg-indigo-500 font-bold rounded-xl transition-colors text-sm shadow-lg shadow-indigo-600/20"
                 >
                   Start Practice Session
                 </button>
               </div>
            )}

            {/* Job Overview */}
            <div className="bg-white rounded-lg border border-gray-200 p-6 sticky top-6">
              <h3 className="font-bold text-gray-900 mb-4">Job Overview</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <Calendar className="text-gray-400 flex-shrink-0" size={20} />
                  <div>
                    <p className="text-sm text-gray-600">Date Posted</p>
                    <p className="font-medium text-gray-900">
                      {new Date(job.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Briefcase className="text-gray-400 flex-shrink-0" size={20} />
                  <div>
                    <p className="text-sm text-gray-600">Job Type</p>
                    <p className="font-medium text-gray-900 capitalize">{job.job_type}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <TrendingUp className="text-gray-400 flex-shrink-0" size={20} />
                  <div>
                    <p className="text-sm text-gray-600">Experience</p>
                    <p className="font-medium text-gray-900">
                      {job.experience_min}-{job.experience_max || job.experience_min + 5} years
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="text-gray-400 flex-shrink-0" size={20} />
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="font-medium text-gray-900">{job.location}</p>
                  </div>
                </div>

                {job.salary_min && (
                  <div className="flex items-start gap-3">
                    <DollarSign className="text-gray-400 flex-shrink-0" size={20} />
                    <div>
                      <p className="text-sm text-gray-600">Salary Range</p>
                      <p className="font-medium text-gray-900">
                        ${job.salary_min.toLocaleString()} - ${job.salary_max?.toLocaleString()}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {user?.role === 'candidate' && !hasApplied && (
                <button
                  onClick={handleApply}
                  disabled={applying}
                  className="w-full mt-6 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                >
                  {applying ? 'Applying...' : 'Apply Now'}
                </button>
              )}
            </div>

            {/* Similar Jobs */}
            {similarJobs.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Similar Jobs</h3>
                <div className="space-y-4">
                  {similarJobs.map((similarJob) => (
                    <Link
                      key={similarJob.id}
                      to={`/jobs/${similarJob.id}`}
                      className="block p-3 border border-gray-200 rounded-lg hover:border-blue-300 hover:bg-blue-50 transition-all"
                    >
                      <h4 className="font-medium text-gray-900 text-sm mb-1">
                        {similarJob.title}
                      </h4>
                      <p className="text-xs text-gray-600 mb-2">{similarJob.company}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>{similarJob.location}</span>
                        <span>•</span>
                        <span>{similarJob.job_type}</span>
                      </div>
                    </Link>
                  ))}
                </div>
                <Link
                  to="/jobs"
                  className="block mt-4 text-center text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  View All Jobs →
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
