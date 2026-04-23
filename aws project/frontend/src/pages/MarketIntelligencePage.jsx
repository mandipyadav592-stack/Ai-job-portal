import { motion } from 'framer-motion';
import { Network, TrendingUp, DollarSign, Activity, Globe2, BarChart3, Users } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function MarketIntelligencePage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-widest mb-3 border border-emerald-100">
          <Activity size={14} className="text-emerald-500" /> Live Data Stream
        </div>
        <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Market Intelligence & Skill Graph</h1>
        <p className="text-gray-500 font-medium mt-1 max-w-3xl">
          Real-time hiring trends, semantic relationship mappings between your skills, and predictive salary benchmarks powered by our continuous sensing engine.
        </p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center"><TrendingUp size={20} /></div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Top Trending Skill</p>
          </div>
          <p className="text-3xl font-black text-gray-900 mt-2">Generative AI</p>
          <p className="text-sm font-bold text-emerald-500 mt-2 flex items-center gap-1">+142% demand increase</p>
        </div>
        
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center"><DollarSign size={20} /></div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Sector Salary Benchmark</p>
          </div>
          <p className="text-3xl font-black text-gray-900 mt-2">$145k <span className="text-lg text-gray-400 font-semibold">avg</span></p>
          <p className="text-sm font-bold text-emerald-500 mt-2 flex items-center gap-1">+12% vs last year</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-[0_4px_20px_rgb(0,0,0,0.02)]">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center"><Globe2 size={20} /></div>
            <p className="text-sm font-bold text-gray-500 uppercase tracking-wider">Hiring Hotspots</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
             <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold">San Francisco</span>
             <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold">New York</span>
             <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-lg text-xs font-bold">Remote</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Knowledge Graph Engine */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
           <div className="flex items-center justify-between mb-6">
             <div>
               <h2 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                 <Network className="text-indigo-600" /> Skill Graph + Knowledge Mapping
               </h2>
               <p className="text-sm text-gray-500 font-medium mt-1">
                 Discover hidden adjacent roles based on semantic skill connections.
               </p>
             </div>
           </div>

           {/* Mockup Graph View */}
           <div className="relative h-64 bg-gray-50 rounded-2xl border border-gray-100 overflow-hidden flex items-center justify-center">
             <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
             
             {/* Fake Nodes */}
             <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute z-20 px-4 py-2 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/30 text-sm z-30">
               React Engineeer
             </motion.div>
             
             {/* Adjacent paths */}
             <svg className="absolute inset-0 w-full h-full z-10" pointerEvents="none">
               <motion.line x1="50%" y1="50%" x2="25%" y2="25%" stroke="#a5b4fc" strokeWidth="2" strokeDasharray="5,5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
               <motion.line x1="50%" y1="50%" x2="75%" y2="25%" stroke="#a5b4fc" strokeWidth="2" strokeDasharray="5,5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
               <motion.line x1="50%" y1="50%" x2="50%" y2="80%" stroke="#a5b4fc" strokeWidth="2" strokeDasharray="5,5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
             </svg>

             <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.5 }} className="absolute z-20 left-[15%] top-[15%] px-3 py-1.5 bg-white text-gray-800 font-bold border border-gray-200 rounded-lg shadow text-xs">
               Frontend Arch. (85% Match)
             </motion.div>
             <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.7 }} className="absolute z-20 right-[15%] top-[15%] px-3 py-1.5 bg-white text-gray-800 font-bold border border-gray-200 rounded-lg shadow text-xs">
               Fullstack Node (70% Match)
             </motion.div>
             <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.9 }} className="absolute z-20 bottom-[10%] px-3 py-1.5 bg-white text-gray-800 font-bold border border-gray-200 rounded-lg shadow text-xs">
               UX Engineer (92% Match)
             </motion.div>
           </div>
           
           <div className="mt-6 flex justify-between items-center px-4 py-3 bg-indigo-50 rounded-xl border border-indigo-100">
             <span className="text-sm font-bold text-indigo-900">Highest Adjacent Value: UX Engineering</span>
             <button onClick={() => navigate('/career-twin')} className="text-xs font-bold bg-white px-3 py-1.5 rounded border border-indigo-200 text-indigo-700 hover:bg-indigo-100 transition">View Learning Gap</button>
           </div>
        </div>

        {/* Company Hiring Patterns / Community */}
        <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 ring-8 ring-blue-50/50">
            <Users size={32} className="text-blue-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3 tracking-tight">Continuous Talent Network</h2>
          <p className="text-gray-500 font-medium max-w-sm mb-8 leading-relaxed">
            Stop applying to black holes. By joining specific high-value talent pools, you enable passive hiring where recruiters bid on your profile continuously based on aggregated data.
          </p>
          
          <button onClick={() => navigate('/jobs')} className="px-8 py-3 bg-gray-900 hover:bg-gray-800 text-white font-bold rounded-xl w-full max-w-sm transition-transform hover:-translate-y-0.5 shadow-xl shadow-gray-900/20">
            Explore Active Talent Pools
          </button>
        </div>

      </div>
    </div>
  );
}
