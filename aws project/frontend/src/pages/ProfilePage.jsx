import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import {
  User, Plus, X, Upload, Download, Linkedin, Github,
  MapPin, Phone, Mail, Briefcase, GraduationCap, Star,
  Edit2, Check, Zap, FileText, Award, ChevronRight, Activity
} from 'lucide-react';
import { Button, Input, Textarea, SkillTag, Avatar, ScoreCircle, ProgressBar } from '../components/ui';
import { useAuth } from '../contexts/AuthContext';

const POPULAR_SKILLS = [
  'Python', 'JavaScript', 'React', 'Node.js', 'SQL', 'Machine Learning',
  'AWS', 'Docker', 'TypeScript', 'FastAPI', 'MongoDB', 'PostgreSQL',
  'Data Analysis', 'Excel', 'Power BI', 'Tableau', 'Java', 'Git',
];

// Helper to make sleek cards
function SleekCard({ children, title, subtitle, action, className = '' }) {
  return (
    <div className={`bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-8 ${className}`}>
      {(title || subtitle || action) && (
        <div className="flex items-start justify-between mb-6">
          <div>
            {title && <h2 className="text-xl font-bold text-gray-900 tracking-tight">{title}</h2>}
            {subtitle && <p className="text-sm text-gray-500 font-medium mt-1">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </div>
  );
}

function ResumeHealthCard({ profile }) {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkHealth = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const resumeText = [
        profile.summary || '',
        ...(profile.skills || []),
        `${profile.experience_years} years experience`,
        profile.location || '',
      ].join(' ');

      const res = await axios.post('/resume-health', {
        content: resumeText,
        target_role: '',
      });
      setHealth(res.data);
    } catch {
      toast.error('Failed to check health score');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SleekCard title="Resume Health Score" subtitle="AI-powered profile analysis">
      {health ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex items-center gap-6 mb-6">
            <ScoreCircle score={health.score} size={90} />
            <div className="flex-1">
              <p className="text-sm font-bold text-gray-700 mb-2 tracking-wide uppercase">ATS Compatibility</p>
              <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" style={{ width: `${health.ats_score}%` }}></div>
              </div>
              <p className="text-xs text-gray-500 mt-1 font-semibold text-right">{health.ats_score}%</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 mb-6">
            {health.suggestions?.map((s, i) => (
              <div key={i} className="flex gap-2.5 p-3 bg-amber-50 rounded-xl text-xs font-semibold text-amber-800 border border-amber-100/50">
                <Zap size={14} className="flex-shrink-0 mt-0.5 text-amber-500" />
                <span>{s}</span>
              </div>
            ))}
          </div>
          <button 
            onClick={checkHealth} 
            disabled={loading}
            className="w-full flex justify-center py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold rounded-xl transition-colors border border-gray-200"
          >
            {loading ? 'Analyzing...' : 'Re-analyze Profile'}
          </button>
        </motion.div>
      ) : (
        <div className="text-center py-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-50 to-indigo-100 mx-auto flex items-center justify-center mb-4 ring-4 ring-white shadow-inner">
            <Activity size={24} className="text-indigo-600" />
          </div>
          <p className="text-sm text-gray-500 mb-6 font-medium leading-relaxed max-w-xs mx-auto">
            Get instant AI feedback on your profile's ATS compatibility and job-readiness.
          </p>
          <button onClick={checkHealth} disabled={loading} className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2">
            <Zap size={16} /> {loading ? 'Scanning...' : 'Analyze Profile Now'}
          </button>
        </div>
      )}
    </SleekCard>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const fileRef = useRef();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [newSkill, setNewSkill] = useState('');

  const [form, setForm] = useState({
    skills: [],
    experience_years: 0,
    education: [],
    location: '',
    phone: '',
    linkedin: '',
    github: '',
    summary: '',
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get('/profile');
      setProfile(res.data);
      setForm({
        skills: res.data.skills || [],
        experience_years: res.data.experience_years || 0,
        education: res.data.education || [],
        location: res.data.location || '',
        phone: res.data.phone || '',
        linkedin: res.data.linkedin || '',
        github: res.data.github || '',
        summary: res.data.summary || '',
      });
    } catch {
      // Profile doesn't exist yet
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      if (profile) {
        const res = await axios.put('/profile', form);
        setProfile(res.data);
      } else {
        const res = await axios.post('/profile', form);
        setProfile(res.data);
      }
      setEditing(false);
      toast.success('Profile saved successfully!');
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddSkill = (skill) => {
    const s = skill.trim();
    if (s && !form.skills.includes(s)) {
      setForm(f => ({ ...f, skills: [...f.skills, s] }));
      setNewSkill('');
    }
  };

  const handleRemoveSkill = (skill) => {
    setForm(f => ({ ...f, skills: f.skills.filter(s => s !== skill) }));
  };

  const handleResumeUpload = async (file) => {
    if (!file || !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Please upload a PDF file');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await axios.post('/profile/resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Resume uploaded successfully!');
      fetchProfile();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const addEducation = () => {
    setForm(f => ({
      ...f,
      education: [...f.education, { degree: '', institution: '', year: '', grade: '' }]
    }));
  };

  const updateEducation = (index, field, value) => {
    setForm(f => ({
      ...f,
      education: f.education.map((e, i) => i === index ? { ...e, [field]: value } : e)
    }));
  };

  const removeEducation = (index) => {
    setForm(f => ({ ...f, education: f.education.filter((_, i) => i !== index) }));
  };

  const profileCompleteness = () => {
    if (!form) return 0;
    const checks = [
      form.summary?.length > 0,
      form.skills?.length > 0,
      form.education?.length > 0,
      form.location?.length > 0,
      form.phone?.length > 0,
      form.experience_years > 0,
      profile?.resume_url,
    ];
    return Math.round((checks.filter(Boolean).length / checks.length) * 100);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const completeness = profileCompleteness();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Your Digital Profile</h1>
          <p className="text-gray-500 font-medium mt-1">Manage your professional identity and stand out to recruiters.</p>
        </div>
        <button
          onClick={() => editing ? handleSave() : setEditing(!editing)}
          className={`inline-flex items-center justify-center px-6 py-2.5 rounded-xl font-bold transition-all shadow-sm ${
            editing 
              ? 'bg-green-600 hover:bg-green-700 text-white' 
              : 'bg-white hover:bg-gray-50 text-gray-900 border border-gray-200 hover:border-gray-300'
          }`}
        >
          {editing ? (
            <><Check size={16} className="mr-2" /> Save Active Changes</>
          ) : (
            <><Edit2 size={16} className="mr-2 text-gray-500" /> Edit Profile</>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Left Column - Main Details */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Identity Card */}
          <SleekCard className="relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 opacity-90"></div>
            
            <div className="relative pt-16 flex flex-col sm:flex-row gap-6 items-start sm:items-end mb-8">
              <div className="w-32 h-32 rounded-2xl border-4 border-white bg-white shadow-lg overflow-hidden flex items-center justify-center text-4xl font-bold text-white bg-gradient-to-br from-indigo-500 to-purple-500 shadow-indigo-500/20">
                {user?.first_name?.[0]}{user?.last_name?.[0]}
              </div>
              <div className="flex-1 pb-2">
                <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center gap-2">
                  {user?.first_name} {user?.last_name}
                  {completeness >= 80 && <Star size={20} className="text-yellow-400 fill-yellow-400" />}
                </h2>
                <p className="text-lg text-indigo-600 font-semibold mt-1">
                  {user?.role === 'recruiter' ? user?.company || 'Recruiter Professional' : `${form.experience_years || 0} Years Experience in Tech`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
               <div className="flex items-center gap-3 text-sm font-medium text-gray-600">
                 <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400"><MapPin size={16} /></div>
                 {form.location ? form.location : <span onClick={() => setEditing(true)} className="italic text-gray-400 cursor-pointer hover:underline hover:text-indigo-600">Location not set</span>}
               </div>
               <div className="flex items-center gap-3 text-sm font-medium text-gray-600">
                 <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400"><Mail size={16} /></div>
                 {user?.email}
               </div>
               <div className="flex items-center gap-3 text-sm font-medium text-gray-600">
                 <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400"><Phone size={16} /></div>
                 {form.phone ? form.phone : <span onClick={() => setEditing(true)} className="italic text-gray-400 cursor-pointer hover:underline hover:text-indigo-600">Phone not set</span>}
               </div>
               <div className="flex items-center gap-3 text-sm font-medium text-gray-600">
                 <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400"><Briefcase size={16} /></div>
                 {form.experience_years} Years Active
               </div>
            </div>
            
            {/* Completion Bar */}
            <div className="mt-8 p-5 bg-gradient-to-tr from-gray-50 to-white rounded-2xl border border-gray-100">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-bold text-gray-700">Profile Readiness</span>
                <span className={`text-sm font-extrabold ${completeness >= 80 ? 'text-green-600' : 'text-blue-600'}`}>{completeness}%</span>
              </div>
              <div className="h-2.5 w-full bg-gray-200 rounded-full overflow-hidden shadow-inner">
                <motion.div 
                  initial={{ width: 0 }} animate={{ width: `${completeness}%` }} transition={{ duration: 1, delay: 0.2 }}
                  className={`h-full rounded-full ${completeness >= 80 ? 'bg-gradient-to-r from-green-400 to-green-500' : 'bg-gradient-to-r from-blue-400 to-blue-500'}`}
                ></motion.div>
              </div>
            </div>
          </SleekCard>

          {/* About / Summary */}
          <SleekCard title="Professional Summary">
            {editing ? (
              <Textarea
                value={form.summary}
                onChange={e => setForm(f => ({ ...f, summary: e.target.value }))}
                placeholder="Write a brief summary about your professional journey, skills, and goals..."
                style={{ minHeight: 140 }}
                className="w-full mt-2"
              />
            ) : form.summary ? (
              <p className="text-gray-600 leading-relaxed font-medium">{form.summary}</p>
            ) : (
              <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50">
                <p className="text-gray-500 font-medium mb-3">No summary provided</p>
                <button onClick={() => setEditing(true)} className="text-indigo-600 font-bold hover:text-indigo-700">
                  + Add your professional story
                </button>
              </div>
            )}
          </SleekCard>

          {/* Skills */}
          <SleekCard title="Core Attributes & Skills" subtitle={`${form.skills?.length || 0} skills tracked globally`}>
            <div className="flex flex-wrap gap-2 mb-6">
              {form.skills?.map(skill => (
                <div key={skill} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-xl text-sm font-bold border border-indigo-100">
                  {skill}
                  {editing && (
                    <button onClick={() => handleRemoveSkill(skill)} className="hover:bg-indigo-200 rounded-full p-0.5 transition-colors">
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
              {(!form.skills || form.skills.length === 0) && (
                <p className="text-sm font-medium text-gray-400 italic py-2">No skills added yet.</p>
              )}
            </div>

            {editing && (
              <div className="p-5 bg-gray-50 rounded-2xl border border-gray-100">
                <div className="flex gap-2 mb-4">
                  <input
                    value={newSkill}
                    onChange={e => setNewSkill(e.target.value)}
                    placeholder="E.g., GraphQL, TensorFlow..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all font-medium text-sm"
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddSkill(newSkill); } }}
                  />
                  <button onClick={() => handleAddSkill(newSkill)} className="px-5 py-2 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition">
                    Add
                  </button>
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wide">Suggested Skills</p>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_SKILLS.filter(s => !form.skills?.includes(s)).map(s => (
                      <button key={s} onClick={() => handleAddSkill(s)} className="px-3 py-1 bg-white border border-gray-200 text-gray-600 rounded-lg text-xs font-semibold hover:border-indigo-300 hover:text-indigo-600 transition-colors shadow-sm">
                        + {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </SleekCard>

          {/* Education */}
          <SleekCard 
            title="Educational Background" 
            action={editing && <button onClick={addEducation} className="flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-800"><Plus size={16} /> Add Program</button>}
          >
            {form.education?.length === 0 && !editing ? (
               <div className="text-center py-6 border-2 border-dashed border-gray-200 rounded-2xl bg-gray-50">
                 <GraduationCap size={24} className="mx-auto mb-2 text-gray-400" />
                 <p className="text-gray-500 font-medium mb-2">No education history</p>
                 <button onClick={() => setEditing(true)} className="text-indigo-600 font-bold hover:text-indigo-700 text-sm">
                   + Add Education
                 </button>
               </div>
            ) : (
              <div className="space-y-6">
                {form.education?.map((edu, i) => (
                  <div key={i} className="relative">
                    {editing ? (
                      <div className="p-5 bg-gray-50 rounded-2xl border border-gray-200 grid grid-cols-1 sm:grid-cols-2 gap-4 relative">
                        <button onClick={() => removeEducation(i)} className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition">
                          <X size={16} />
                        </button>
                        <Input label="Degree / Certificate" value={edu.degree} onChange={e => updateEducation(i, 'degree', e.target.value)} placeholder="e.g. B.S. Computer Science" />
                        <Input label="Institution" value={edu.institution} onChange={e => updateEducation(i, 'institution', e.target.value)} placeholder="e.g. Stanford University" />
                        <Input label="Year" value={edu.year} onChange={e => updateEducation(i, 'year', e.target.value)} placeholder="e.g. 2020 - 2024" />
                        <Input label="Grade / GPA" value={edu.grade} onChange={e => updateEducation(i, 'grade', e.target.value)} placeholder="e.g. 3.8/4.0" />
                      </div>
                    ) : (
                      <div className="flex gap-4 p-4 rounded-2xl hover:bg-gray-50 transition border border-transparent hover:border-gray-100">
                        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0 shadow-inner ring-1 ring-indigo-100/50">
                          <GraduationCap size={24} />
                        </div>
                        <div>
                          <h4 className="text-lg font-bold text-gray-900">{edu.degree}</h4>
                          <p className="text-sm font-semibold text-gray-600">{edu.institution}</p>
                          <p className="text-xs font-medium text-gray-400 mt-1">{edu.year} {edu.grade && <span className="ml-2 px-1.5 py-0.5 bg-gray-100 rounded text-gray-600">{edu.grade}</span>}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </SleekCard>

          {editing && (
             <SleekCard title="Edit Contact Details">
               <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                 <Input label="Current City" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="e.g. San Francisco, CA" icon={<MapPin size={16} />} />
                 <Input label="Mobile Phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+1 ..." icon={<Phone size={16} />} />
                 <Input label="LinkedIn Username/URL" value={form.linkedin} onChange={e => setForm(f => ({ ...f, linkedin: e.target.value }))} placeholder="linkedin.com/in/you" icon={<Linkedin size={16} />} />
                 <Input label="GitHub Handle/URL" value={form.github} onChange={e => setForm(f => ({ ...f, github: e.target.value }))} placeholder="github.com/you" icon={<Github size={16} />} />
                 <Input label="Experience Years" type="number" min={0} max={50} value={form.experience_years} onChange={e => setForm(f => ({ ...f, experience_years: parseFloat(e.target.value) || 0 }))} icon={<Briefcase size={16} />} />
               </div>
             </SleekCard>
          )}

        </div>

        {/* Right Column - Sidemenu elements */}
        <div className="space-y-8">
          
          {user?.role === 'candidate' && <ResumeHealthCard profile={profile ? form : null} />}

          {/* Quick Connect Links */}
          <SleekCard title="Digital Presence" className="bg-gradient-to-b from-gray-900 to-indigo-950 text-white !border-none">
             <div className="space-y-3 mt-4">
               {form.linkedin ? (
                 <a href={form.linkedin.startsWith('http') ? form.linkedin : `https://${form.linkedin}`} target="_blank" rel="noreferrer"
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/20 transition backdrop-blur-sm border border-white/5 text-white decoration-transparent font-medium"
                 >
                   <div className="w-8 h-8 rounded-lg bg-[#0077b5] flex items-center justify-center text-white shrink-0"><Linkedin size={16} /></div>
                   <span className="flex-1 text-sm truncate">{form.linkedin}</span>
                   <ChevronRight size={16} className="text-gray-400" />
                 </a>
               ) : (
                 <div onClick={() => setEditing(true)} className="text-sm font-medium text-indigo-200/60 p-3 italic cursor-pointer hover:underline hover:text-white transition-colors">LinkedIn not connected</div>
               )}

               {form.github ? (
                 <a href={form.github.startsWith('http') ? form.github : `https://${form.github}`} target="_blank" rel="noreferrer"
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/20 transition backdrop-blur-sm border border-white/5 text-white decoration-transparent font-medium"
                 >
                   <div className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-white shrink-0"><Github size={16} /></div>
                   <span className="flex-1 text-sm truncate">{form.github}</span>
                   <ChevronRight size={16} className="text-gray-400" />
                 </a>
               ) : (
                 <div onClick={() => setEditing(true)} className="text-sm font-medium text-indigo-200/60 p-3 italic cursor-pointer hover:underline hover:text-white transition-colors">GitHub not connected</div>
               )}
             </div>
          </SleekCard>

          {/* Document Upload */}
          <SleekCard title="Master Resume" subtitle="Your primary application document">
            {profile?.resume_url && (
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-xl border border-green-100 mb-4">
                <FileText size={24} className="text-green-600 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-green-800 truncate">ATS_Resume.pdf</p>
                  <p className="text-xs font-semibold text-green-600/70">Verified & Active</p>
                </div>
                <a href={`${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}${profile.resume_url}`} download className="p-2 bg-white rounded-lg text-green-700 hover:bg-green-100 shadow-sm transition">
                  <Download size={16} />
                </a>
              </div>
            )}

            <div
              className={`p-6 border-2 border-dashed rounded-2xl text-center cursor-pointer transition-all ${
                profile?.resume_url ? 'border-gray-200 hover:border-gray-300 bg-gray-50' : 'border-indigo-200 hover:border-indigo-400 bg-indigo-50/50 hover:bg-indigo-50'
              }`}
              onClick={() => fileRef.current?.click()}
            >
              <div className="w-12 h-12 bg-white rounded-full shadow-sm flex items-center justify-center mx-auto mb-3 text-indigo-500">
                <Upload size={20} />
              </div>
              <p className="text-sm font-bold text-gray-700">{uploading ? 'Processing...' : 'Click to override resume'}</p>
              <p className="text-xs font-medium text-gray-500 mt-1">PDF max 5MB</p>
              <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={e => handleResumeUpload(e.target.files[0])} />
            </div>
          </SleekCard>

        </div>
      </div>
    </div>
  );
}