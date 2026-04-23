import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Briefcase, Search, MapPin, TrendingUp, Users, Star, ArrowRight,
  CheckCircle, Zap, Shield, Globe, ChevronRight, Play, Award,
  Building2, Code, BarChart3, Stethoscope, GraduationCap
} from 'lucide-react';
import { Button } from '../components/ui';

const stats = [
  { value: '50K+', label: 'Active Jobs' },
  { value: '2M+', label: 'Job Seekers' },
  { value: '10K+', label: 'Companies' },
  { value: '95%', label: 'Placement Rate' },
];

const features = [
  {
    icon: <Zap size={24} />, color: '#3b82f6',
    title: 'AI Resume Scoring',
    desc: 'Get instant feedback on your resume with our AI that checks ATS compatibility, skill gaps, and keyword density.',
  },
  {
    icon: <TrendingUp size={24} />, color: '#8b5cf6',
    title: 'Smart Job Matching',
    desc: 'Our AI analyzes your profile and matches you with the best opportunities based on skills, experience, and location.',
  },
  {
    icon: <Users size={24} />, color: '#22c55e',
    title: 'AI Candidate Ranking',
    desc: 'Recruiters use AI to automatically rank and shortlist the most qualified candidates in seconds.',
  },
  {
    icon: <Shield size={24} />, color: '#f59e0b',
    title: 'Verified Companies',
    desc: 'All companies on our platform are verified. No fake job postings, no scams — just real opportunities.',
  },
  {
    icon: <Globe size={24} />, color: '#06b6d4',
    title: 'Remote & Global Jobs',
    desc: 'Explore thousands of remote, hybrid, and on-site roles from top companies across India and globally.',
  },
  {
    icon: <Award size={24} />, color: '#ef4444',
    title: 'Skill Gap Roadmap',
    desc: 'Know exactly what skills you need and get a personalized 7-day learning roadmap to close the gap.',
  },
];

const categories = [
  { icon: <Code size={22} />, label: 'Technology', count: '12,500+', color: '#3b82f6' },
  { icon: <BarChart3 size={22} />, label: 'Data & Analytics', count: '4,800+', color: '#8b5cf6' },
  { icon: <Building2 size={22} />, label: 'Finance', count: '3,200+', color: '#22c55e' },
  { icon: <Stethoscope size={22} />, label: 'Healthcare', count: '2,900+', color: '#ef4444' },
  { icon: <GraduationCap size={22} />, label: 'Education', count: '1,800+', color: '#f59e0b' },
  { icon: <Briefcase size={22} />, label: 'Management', count: '5,400+', color: '#06b6d4' },
];

const testimonials = [
  {
    name: 'Priya Sharma',
    role: 'Software Engineer at Infosys',
    avatar: 'PS',
    text: 'TalentAI helped me land my dream job in just 2 weeks. The AI resume scorer showed me exactly what was missing and I fixed it.',
    rating: 5,
  },
  {
    name: 'Rahul Mehta',
    role: 'Data Analyst at Razorpay',
    avatar: 'RM',
    text: 'The job match score is incredibly accurate. I applied to only 5 jobs and got 3 interviews. Quality over quantity!',
    rating: 5,
  },
  {
    name: 'Ananya Singh',
    role: 'HR Manager at Flipkart',
    avatar: 'AS',
    text: 'As a recruiter, the AI candidate ranking saves me hours. I can screen 200 applicants in 10 minutes.',
    rating: 5,
  },
];

const trendingJobs = [
  { title: 'React Developer', company: 'Swiggy', location: 'Bengaluru', salary: '₹12-20 LPA', type: 'Full-time' },
  { title: 'Data Scientist', company: 'PhonePe', location: 'Remote', salary: '₹18-30 LPA', type: 'Full-time' },
  { title: 'Product Manager', company: 'Meesho', location: 'Bengaluru', salary: '₹25-40 LPA', type: 'Full-time' },
  { title: 'DevOps Engineer', company: 'Ola', location: 'Mumbai', salary: '₹15-25 LPA', type: 'Full-time' },
];

export default function LandingPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (searchLocation) params.set('location', searchLocation);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div style={{ fontFamily: 'var(--font-sans)', background: 'white' }}>
      {/* ─── NAVBAR ─────────────────────────────────── */}
      <nav style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--gray-200)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 1.5rem', height: 64, display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem' }}>
            <div style={{ width: 36, height: 36, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Briefcase size={18} color="white" />
            </div>
            <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-900)', letterSpacing: '-0.02em' }}>
              TalentAI
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginLeft: '1.5rem' }}>
            {[
              { label: 'Jobs', href: '/jobs' },
              { label: 'Companies', href: '#companies' },
              { label: 'Salary AI', href: '#salary' },
              { label: 'About', href: '#about' }
            ].map(item => (
              <a key={item.label} href={item.href} style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--gray-600)', transition: 'color 150ms', textDecoration: 'none' }}
                onMouseEnter={e => e.target.style.color = 'var(--primary-600)'}
                onMouseLeave={e => e.target.style.color = 'var(--gray-600)'}
              >{item.label}</a>
            ))}
          </div>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <Link to="/login">
              <Button variant="secondary" size="sm">Log In</Button>
            </Link>
            <Link to="/register">
              <Button size="sm">Get Started Free</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* ─── HERO ────────────────────────────────────── */}
      <section className="hero-section">
        <div className="hero-bg-orbs">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>

        <div className="hero-content" style={{ maxWidth: 1200, margin: '0 auto', padding: '5rem 1.5rem', width: '100%' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 999, padding: '0.375rem 1rem', marginBottom: '1.5rem' }}>
            <Zap size={14} color="#fbbf24" />
            <span style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>
              AI-Powered Job Platform · Trusted by 2M+ Job Seekers
            </span>
          </div>

          <h1 className="hero-title" style={{ color: 'white', marginBottom: '1.25rem', maxWidth: 720 }}>
            Find Your Dream Job with{' '}
            <span className="hero-gradient-text">AI Precision</span>
          </h1>

          <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.75)', maxWidth: 560, lineHeight: 1.7, marginBottom: '2.5rem' }}>
            India's smartest job platform. AI scores your resume, finds perfect matches,
            and gives you a roadmap to the career you deserve.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch}>
            <div className="hero-search-bar" style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', flex: 1, gap: '0.5rem', padding: '0 0.5rem' }}>
                <Search size={18} color="var(--gray-400)" style={{ flexShrink: 0 }} />
                <input
                  className="hero-search-input"
                  placeholder="Job title, skills, or company"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                />
              </div>
              <div style={{ width: 1, height: 24, background: 'var(--gray-200)' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0 0.5rem' }}>
                <MapPin size={18} color="var(--gray-400)" style={{ flexShrink: 0 }} />
                <input
                  className="hero-search-input"
                  placeholder="Location or Remote"
                  value={searchLocation}
                  onChange={e => setSearchLocation(e.target.value)}
                  style={{ maxWidth: 180 }}
                />
              </div>
              <Button type="submit" size="lg" style={{ borderRadius: 12 }}>
                Search Jobs
              </Button>
            </div>
          </form>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
            {['React Developer', 'Data Scientist', 'Product Manager', 'DevOps', 'Remote Jobs'].map(tag => (
              <button key={tag}
                onClick={() => { setSearchQuery(tag); }}
                style={{
                  padding: '0.3rem 0.875rem', borderRadius: 999, fontSize: '0.8125rem',
                  background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.85)',
                  border: '1px solid rgba(255,255,255,0.2)', cursor: 'pointer',
                  transition: 'background 150ms',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
                onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ─── STATS ───────────────────────────────────── */}
      <section style={{ background: 'var(--gray-50)', padding: '3rem 1.5rem', borderBottom: '1px solid var(--gray-200)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '1rem' }}>
          {stats.map(s => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--primary-600)', letterSpacing: '-0.02em' }}>{s.value}</div>
              <div style={{ fontSize: '0.875rem', color: 'var(--gray-500)', fontWeight: 500, marginTop: '0.25rem' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── ABOUT / FEATURES ────────────────────────── */}
      <section id="about" style={{ padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
            <span style={{ fontSize: '0.8125rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary-600)' }}>
              Why TalentAI?
            </span>
            <h2 style={{ fontSize: 'clamp(1.75rem,4vw,2.5rem)', fontWeight: 900, color: 'var(--gray-900)', marginTop: '0.5rem', letterSpacing: '-0.02em' }}>
              The Smartest Way to Get Hired
            </h2>
            <p style={{ fontSize: '1.0625rem', color: 'var(--gray-500)', maxWidth: 560, margin: '1rem auto 0', lineHeight: 1.7 }}>
              From resume to offer letter — our AI guides every step of your job search journey.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {features.map(f => (
              <div key={f.title}
                style={{
                  padding: '1.75rem', borderRadius: 'var(--radius-lg)', border: '1px solid var(--gray-200)',
                  background: 'white', transition: 'all 250ms ease', cursor: 'pointer',
                }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 32px rgb(37 99 235/0.12)'; e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'var(--primary-200)'; }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; e.currentTarget.style.borderColor = 'var(--gray-200)'; }}
              >
                <div style={{ width: 48, height: 48, borderRadius: 12, background: `${f.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: f.color, marginBottom: '1rem' }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--gray-900)', marginBottom: '0.5rem' }}>{f.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)', lineHeight: 1.7 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── JOB CATEGORIES ──────────────────────────── */}
      <section id="jobs" style={{ background: 'var(--gray-50)', padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: 'clamp(1.5rem,3vw,2.25rem)', fontWeight: 900, color: 'var(--gray-900)', letterSpacing: '-0.02em' }}>
              Explore by Category
            </h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
            {categories.map(cat => (
              <Link to={`/jobs?category=${cat.label}`} key={cat.label}
                style={{
                  padding: '1.5rem 1rem', background: 'white', border: '1px solid var(--gray-200)',
                  borderRadius: 'var(--radius-lg)', textAlign: 'center', textDecoration: 'none',
                  transition: 'all 250ms ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = cat.color; e.currentTarget.style.boxShadow = `0 4px 20px ${cat.color}22`; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--gray-200)'; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}
              >
                <div style={{ width: 48, height: 48, borderRadius: 12, background: `${cat.color}18`, color: cat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 0.75rem' }}>
                  {cat.icon}
                </div>
                <p style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--gray-800)', marginBottom: '0.25rem' }}>{cat.label}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{cat.count} jobs</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── TRENDING JOBS ───────────────────────────── */}
      <section style={{ padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
            <h2 style={{ fontSize: 'clamp(1.5rem,3vw,2rem)', fontWeight: 900, color: 'var(--gray-900)', letterSpacing: '-0.02em' }}>
              Trending Jobs
            </h2>
            <Link to="/jobs">
              <Button variant="secondary" size="sm" iconRight={<ChevronRight size={16} />}>View All</Button>
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1rem' }}>
            {trendingJobs.map(job => (
              <Link to="/jobs" key={job.title}
                style={{
                  padding: '1.25rem 1.5rem', background: 'white', border: '1px solid var(--gray-200)',
                  borderRadius: 'var(--radius-lg)', textDecoration: 'none',
                  transition: 'all 250ms ease', display: 'block',
                }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--primary-300)'; e.currentTarget.style.boxShadow = '0 4px 20px rgb(37 99 235/0.1)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--gray-200)'; e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.875rem' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 10, background: 'var(--primary-50)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem', color: 'var(--primary-600)' }}>
                    {job.company[0]}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, color: 'var(--gray-900)', fontSize: '0.9375rem' }}>{job.title}</p>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--gray-500)' }}>{job.company}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.875rem' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                    <MapPin size={12} /> {job.location}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', color: 'var(--gray-500)' }}>
                    • {job.salary}
                  </span>
                </div>
                <span style={{ fontSize: '0.75rem', background: 'var(--primary-100)', color: 'var(--primary-700)', padding: '0.2rem 0.625rem', borderRadius: 999, fontWeight: 600 }}>
                  {job.type}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ─── COMPANIES ───────────────────────────────── */}
      <section id="companies" style={{ background: 'white', padding: '5rem 1.5rem', borderTop: '1px solid var(--gray-200)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.5rem,3vw,2.25rem)', fontWeight: 900, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '1rem' }}>
            Top Companies Hiring Now
          </h2>
          <p style={{ color: 'var(--gray-500)', maxWidth: 600, margin: '0 auto 3rem' }}>
            Get direct visibility to recruiters from the world's most innovative companies. Our AI ranking puts your profile right at the top.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '2rem' }}>
             {['Google', 'Microsoft', 'Amazon', 'Meta', 'Netflix', 'Tesla', 'Adobe', 'Salesforce'].map(company => (
               <div key={company} style={{ 
                 padding: '1.5rem 2.5rem', 
                 background: 'var(--gray-50)', 
                 borderRadius: '1rem', 
                 fontSize: '1.25rem', 
                 fontWeight: 800, 
                 color: 'var(--gray-400)',
                 border: '1px solid var(--gray-200)'
               }}>
                 {company}
               </div>
             ))}
          </div>
        </div>
      </section>

      {/* ─── SALARY INSIGHTS ─────────────────────────── */}
      <section id="salary" style={{ background: 'var(--gray-50)', padding: '5rem 1.5rem', borderTop: '1px solid var(--gray-200)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', gap: '4rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 400px' }}>
            <h2 style={{ fontSize: 'clamp(1.5rem,3vw,2.25rem)', fontWeight: 900, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '1rem' }}>
              AI Salary Predictor
            </h2>
            <p style={{ color: 'var(--gray-600)', fontSize: '1.125rem', lineHeight: 1.6, marginBottom: '2rem' }}>
              Don't guess your worth. Our AI engine analyzes millions of data points across locations, skills, and experience levels to give you a precise salary estimate.
            </p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '1rem' }}>
              {[
                { title: 'Real-time Market Data', desc: 'Updated daily from 50k+ active job postings' },
                { title: 'Skill Premium Analysis', desc: 'See how adding one skill increases your salary' },
                { title: 'Negotiation Power', desc: 'Get confident before heading into the interview' }
              ].map(item => (
                <li key={item.title} style={{ display: 'flex', gap: '1rem' }}>
                  <div style={{ marginTop: '0.25rem' }}>
                    <CheckCircle size={20} color="var(--primary-600)" />
                  </div>
                  <div>
                    <h4 style={{ fontWeight: 700, color: 'var(--gray-900)', fontSize: '1rem' }}>{item.title}</h4>
                    <p style={{ color: 'var(--gray-500)', fontSize: '0.875rem' }}>{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div style={{ flex: '1 1 400px', background: 'white', padding: '2.5rem', borderRadius: '1.5rem', boxShadow: '0 20px 40px rgba(0,0,0,0.08)', border: '1px solid var(--gray-100)' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <p style={{ textTransform: 'uppercase', fontSize: '0.75rem', fontWeight: 700, color: 'var(--gray-400)', letterSpacing: '0.1em' }}>Estimated Salary for</p>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--gray-900)' }}>Senior Frontend Engineer</h3>
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: '0.25rem', marginBottom: '2rem' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: 600, color: 'var(--gray-500)' }}>$</span>
              <span style={{ fontSize: '3.5rem', fontWeight: 900, color: 'var(--primary-600)', letterSpacing: '-0.03em' }}>145k</span>
              <span style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--gray-400)' }}>/yr</span>
            </div>
            <div style={{ height: 8, background: 'var(--gray-100)', borderRadius: 4, width: '100%', marginBottom: '1rem', position: 'relative' }}>
               <div style={{ position: 'absolute', left: '20%', right: '20%', height: '100%', background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)', borderRadius: 4 }}></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--gray-400)', fontWeight: 600 }}>
              <span>$110k</span>
              <span>Average Range</span>
              <span>$180k</span>
            </div>
          </div>
        </div>
      </section>

      {/* ─── TESTIMONIALS ────────────────────────────── */}
      <section style={{ background: 'linear-gradient(135deg, var(--gray-900), #1e1b4b)', padding: '5rem 1.5rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: 'clamp(1.5rem,3vw,2.25rem)', fontWeight: 900, color: 'white', letterSpacing: '-0.02em' }}>
              Real Stories, Real Results
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', marginTop: '0.75rem' }}>Thousands of professionals found their dream jobs</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px,1fr))', gap: '1.5rem' }}>
            {testimonials.map(t => (
              <div key={t.name}
                style={{
                  padding: '1.75rem', borderRadius: 'var(--radius-lg)',
                  background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem' }}>
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={14} fill="#fbbf24" color="#fbbf24" />
                  ))}
                </div>
                <p style={{ fontSize: '0.9375rem', color: 'rgba(255,255,255,0.85)', lineHeight: 1.7, marginBottom: '1.25rem', fontStyle: 'italic' }}>"{t.text}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'linear-gradient(135deg,#3b82f6,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: 'white', fontSize: '0.875rem' }}>
                    {t.avatar}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, color: 'white', fontSize: '0.875rem' }}>{t.name}</p>
                    <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)' }}>{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA ─────────────────────────────────────── */}
      <section style={{ padding: '5rem 1.5rem', background: 'var(--primary-50)', textAlign: 'center' }}>
        <div style={{ maxWidth: 640, margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(1.75rem,4vw,2.5rem)', fontWeight: 900, color: 'var(--gray-900)', letterSpacing: '-0.02em', marginBottom: '1rem' }}>
            Ready to Launch Your Career?
          </h2>
          <p style={{ fontSize: '1.0625rem', color: 'var(--gray-500)', lineHeight: 1.7, marginBottom: '2rem' }}>
            Join 2 million job seekers who found their perfect match with TalentAI.
            Start free, no credit card required.
          </p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register">
              <Button size="xl" iconRight={<ArrowRight size={18} />}>
                Create Free Account
              </Button>
            </Link>
            <Link to="/login">
              <Button variant="secondary" size="xl">
                Sign In
              </Button>
            </Link>
          </div>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginTop: '2rem' }}>
            {['No credit card', 'Free forever plan', 'AI-powered'].map(item => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--gray-600)' }}>
                <CheckCircle size={14} color="var(--green-500)" />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FOOTER ──────────────────────────────────── */}
      <footer style={{ background: 'var(--gray-900)', color: 'rgba(255,255,255,0.6)', padding: '3rem 1.5rem 1.5rem' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '2rem' }}>
            <div style={{ width: 32, height: 32, background: 'linear-gradient(135deg,#2563eb,#7c3aed)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Briefcase size={16} color="white" />
            </div>
            <span style={{ fontSize: '1.125rem', fontWeight: 800, color: 'white' }}>TalentAI</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px,1fr))', gap: '2rem', marginBottom: '2rem' }}>
            {[
              { title: 'For Job Seekers', links: ['Find Jobs', 'Resume Builder', 'Salary Guide', 'Career Advice'] },
              { title: 'For Recruiters', links: ['Post a Job', 'Search Candidates', 'AI Ranking', 'Pricing'] },
              { title: 'Company', links: ['About Us', 'Blog', 'Press', 'Contact'] },
              { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy'] },
            ].map(col => (
              <div key={col.title}>
                <h4 style={{ color: 'white', fontWeight: 700, fontSize: '0.875rem', marginBottom: '1rem' }}>{col.title}</h4>
                <ul style={{ listStyle: 'none' }}>
                  {col.links.map(link => (
                    <li key={link} style={{ marginBottom: '0.5rem' }}>
                      <a href="#" style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.5)', textDecoration: 'none', transition: 'color 150ms' }}
                        onMouseEnter={e => e.target.style.color = 'white'}
                        onMouseLeave={e => e.target.style.color = 'rgba(255,255,255,0.5)'}
                      >{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '1.5rem', textAlign: 'center', fontSize: '0.8125rem' }}>
            © 2026 TalentAI. Built for India's next generation of professionals.
          </div>
        </div>
      </footer>
    </div>
  );
}