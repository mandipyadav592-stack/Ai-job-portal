import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { Plus, X, Briefcase, MapPin, DollarSign, Clock, FileText, Zap } from 'lucide-react';
import { Button, Input, Textarea, Select, Card, SkillTag } from '../components/ui';

const COMMON_SKILLS = ['Python', 'JavaScript', 'React', 'Node.js', 'SQL', 'AWS', 'Docker', 'Machine Learning', 'TypeScript', 'Java', 'Go', 'PostgreSQL'];

export default function PostJobPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [newSkill, setNewSkill] = useState('');

  const [form, setForm] = useState({
    title: '', description: '', requirements: '',
    company: '', location: '', job_type: 'Full-time',
    salary_min: '', salary_max: '',
    experience_min: 0, experience_max: '',
    skills: [],
  });

  const [errors, setErrors] = useState({});

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const addSkill = (s) => {
    const skill = s.trim();
    if (skill && !form.skills.includes(skill)) {
      setForm(f => ({ ...f, skills: [...f.skills, skill] }));
      setNewSkill('');
    }
  };

  const removeSkill = (s) => setForm(f => ({ ...f, skills: f.skills.filter(sk => sk !== s) }));

  const validate = () => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Job title is required';
    if (!form.description.trim()) errs.description = 'Job description is required';
    if (!form.company.trim()) errs.company = 'Company name is required';
    if (!form.location.trim()) errs.location = 'Location is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const payload = {
        ...form,
        salary_min: form.salary_min ? parseFloat(form.salary_min) : null,
        salary_max: form.salary_max ? parseFloat(form.salary_max) : null,
        experience_min: parseFloat(form.experience_min) || 0,
        experience_max: form.experience_max ? parseFloat(form.experience_max) : null,
      };
      const res = await axios.post('/jobs', payload);
      toast.success('Job posted successfully! 🎉');
      navigate(`/jobs/${res.data.id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: '1.75rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '0.25rem' }}>
          Post a New Job
        </h1>
        <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>
          Reach thousands of qualified candidates with AI-powered matching
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Basic Info */}
          <Card title="Job Details" subtitle="Provide basic information about the role">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ gridColumn: '1/-1' }}>
                <Input label="Job Title" required value={form.title} onChange={set('title')} placeholder="e.g. Senior React Developer" error={errors.title} icon={<Briefcase size={16} />} />
              </div>
              <Input label="Company Name" required value={form.company} onChange={set('company')} placeholder="Your company name" error={errors.company} />
              <Input label="Location" required value={form.location} onChange={set('location')} placeholder="Bengaluru, India or Remote" error={errors.location} icon={<MapPin size={16} />} />
              <Select label="Job Type" value={form.job_type} onChange={set('job_type')}>
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Contract</option>
                <option>Internship</option>
                <option>Freelance</option>
              </Select>
            </div>
          </Card>

          {/* Compensation & Experience */}
          <Card title="Compensation & Experience">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem' }}>
              <Input label="Min Salary (₹/yr)" type="number" value={form.salary_min} onChange={set('salary_min')} placeholder="500000" icon={<DollarSign size={16} />} />
              <Input label="Max Salary (₹/yr)" type="number" value={form.salary_max} onChange={set('salary_max')} placeholder="1000000" icon={<DollarSign size={16} />} />
              <Input label="Min Experience (yrs)" type="number" min={0} value={form.experience_min} onChange={set('experience_min')} placeholder="2" icon={<Clock size={16} />} />
              <Input label="Max Experience (yrs)" type="number" min={0} value={form.experience_max} onChange={set('experience_max')} placeholder="5" icon={<Clock size={16} />} />
            </div>
            <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '0.75rem' }}>
              💡 Jobs with salary info get 3x more applications
            </p>
          </Card>

          {/* Description */}
          <Card title="Job Description">
            <Textarea
              label="Describe the role"
              required
              value={form.description}
              onChange={set('description')}
              error={errors.description}
              placeholder={`What will the candidate do in this role?\n\nExample:\n• Lead development of key product features\n• Collaborate with cross-functional teams\n• Mentor junior developers\n• Participate in code reviews`}
              style={{ minHeight: 180 }}
            />
          </Card>

          {/* Requirements */}
          <Card title="Requirements">
            <Textarea
              label="What are you looking for?"
              value={form.requirements}
              onChange={set('requirements')}
              placeholder={`List your requirements:\n\n• 3+ years of relevant experience\n• Strong understanding of React and TypeScript\n• Experience with REST APIs\n• Good communication skills`}
              style={{ minHeight: 140 }}
            />
          </Card>

          {/* Skills */}
          <Card title="Required Skills" subtitle="Add the key skills you're looking for">
            <div className="job-skills" style={{ marginBottom: '1rem', minHeight: 40 }}>
              {form.skills.map(s => (
                <SkillTag key={s} skill={s} onRemove={() => removeSkill(s)} />
              ))}
              {form.skills.length === 0 && (
                <span style={{ fontSize: '0.8125rem', color: 'var(--gray-400)' }}>No skills added yet</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <input
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                placeholder="Type a skill and press Enter"
                className="input"
                style={{ flex: 1 }}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(newSkill); } }}
              />
              <Button type="button" variant="secondary" size="sm" onClick={() => addSkill(newSkill)} icon={<Plus size={14} />}>
                Add Skill
              </Button>
            </div>
            <div>
              <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginBottom: '0.5rem', fontWeight: 600 }}>SUGGESTED:</p>
              <div className="job-skills">
                {COMMON_SKILLS.filter(s => !form.skills.includes(s)).map(s => (
                  <button key={s} type="button"
                    onClick={() => addSkill(s)}
                    style={{ background: 'var(--gray-100)', border: '1px dashed var(--gray-300)', color: 'var(--gray-600)', padding: '0.2rem 0.625rem', borderRadius: 999, fontSize: '0.75rem', cursor: 'pointer', transition: 'all 150ms' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'var(--primary-50)'; e.currentTarget.style.borderColor = 'var(--primary-300)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'var(--gray-100)'; e.currentTarget.style.borderColor = 'var(--gray-300)'; }}
                  >+ {s}</button>
                ))}
              </div>
            </div>
          </Card>

          {/* AI Preview */}
          {form.skills.length > 2 && (
            <div style={{ padding: '1rem 1.25rem', background: 'linear-gradient(135deg, var(--primary-50), #ede9fe)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--primary-200)', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
              <Zap size={18} color="var(--primary-600)" style={{ flexShrink: 0, marginTop: '0.1rem' }} />
              <div>
                <p style={{ fontWeight: 700, color: 'var(--primary-800)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>AI Matching Active</p>
                <p style={{ fontSize: '0.8125rem', color: 'var(--primary-700)', lineHeight: 1.5 }}>
                  Your job will be auto-matched with {form.skills.length} skill criteria. Candidates will see a match score based on their profile.
                </p>
              </div>
            </div>
          )}

          {/* Submit */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', paddingTop: '0.5rem' }}>
            <Button type="button" variant="secondary" onClick={() => navigate('/dashboard')}>
              Cancel
            </Button>
            <Button type="submit" loading={loading} size="lg" icon={<Briefcase size={16} />}>
              Post Job
            </Button>
          </div>
        </div>
      </form>

      {/* Responsive */}
      <style>{`
        @media (max-width: 640px) {
          div[style*="gridTemplateColumns: 1fr 1fr"] { grid-template-columns: 1fr !important; }
          div[style*="gridTemplateColumns: repeat(4,1fr)"] { grid-template-columns: 1fr 1fr !important; }
        }
      `}</style>
    </div>
  );
}