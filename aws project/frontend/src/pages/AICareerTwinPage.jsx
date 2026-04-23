import { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap, BrainCircuit, Target, TrendingUp, Cpu, Bot, Mic, MonitorPlay } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';

export default function AICareerTwinPage() {
  const { user } = useAuth();
  const [simulation, setSimulation] = useState(null);
  const [isAnonymous, setIsAnonymous] = useState(false);

  const toggleAnonymous = () => {
    setIsAnonymous(!isAnonymous);
    if (!isAnonymous) {
      toast.success("Anonymous Talent Mode Enabled! Your identity is hidden.", { icon: '🕵️‍♂️' });
    } else {
      toast.success("Anonymous Talent Mode Disabled. Profile visible.");
    }
  };

  const simulateRandom = () => {
    const skills = ['Machine Learning', 'System Design', 'Web3 & Blockchain', 'Cloud Architecture'];
    const randomSkill = skills[Math.floor(Math.random() * skills.length)];
    handleSimulate(randomSkill);
  };

  const handleSimulate = (skill) => {
    setSimulation({
      skill,
      role: skill === 'Machine Learning' ? 'AI Engineer' : 'Lead Developer',
      salaryJump: '+45%',
      probability: '82%',
      timeline: '6 months'
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-bold uppercase tracking-widest mb-3 border border-indigo-100">
            <Zap size={14} className="text-indigo-500 fill-indigo-500" /> Powered by TalentAI LLM
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">AI Career Twin (Digital Clone)</h1>
          <p className="text-gray-500 font-medium mt-1">
            Your personal AI continuously learning from your trajectory to predict and optimize your career path.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col - Twin Status */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gradient-to-b from-gray-900 to-indigo-950 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl shadow-indigo-900/20">
            <div className="absolute top-0 right-0 p-3 opacity-20"><BrainCircuit size={120} /></div>
            
            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mb-4 ring-4 ring-white/5 backdrop-blur-md relative">
                <div className="absolute inset-0 rounded-full border-t-2 border-indigo-400 animate-spin"></div>
                <Bot size={40} className="text-indigo-300" />
              </div>
              <h2 className="text-xl font-bold tracking-tight">{user?.first_name}'s AI Clone</h2>
              <p className="text-indigo-200/80 text-sm font-medium mt-1 mb-6">Real-time sync active</p>
              
              <div className="w-full space-y-3">
                <div className="flex justify-between text-xs font-bold text-white/70 uppercase">
                  <span>Data Model Confidence</span>
                  <span className="text-indigo-300">94%</span>
                </div>
                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-indigo-400 rounded-full w-[94%] shadow-[0_0_10px_#818cf8]"></div>
                </div>
              </div>
            </div>
            
            <div className="mt-8 border-t border-white/10 pt-6 relative z-10">
               <h3 className="text-xs font-bold text-white/50 uppercase tracking-widest mb-4">Neural Analysis</h3>
               <div className="space-y-3 text-sm font-medium text-indigo-100">
                 <div className="flex items-start gap-2 bg-white/5 p-3 rounded-xl border border-white/5">
                   <Target size={16} className="text-indigo-400 shrink-0 mt-0.5" />
                   Identified a 30% gap in Cloud Deployment skills.
                 </div>
                 <div className="flex items-start gap-2 bg-white/5 p-3 rounded-xl border border-white/5">
                   <TrendingUp size={16} className="text-green-400 shrink-0 mt-0.5" />
                   High demand detected for your React expertise.
                 </div>
               </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
             <div className="flex items-center gap-3 mb-4">
               <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600"><Mic size={20} /></div>
               <div>
                 <h3 className="font-bold text-gray-900">Voice-Based AI Mock Interview</h3>
                 <p className="text-xs text-gray-500 font-medium">Coming next update</p>
               </div>
             </div>
             <p className="text-sm text-gray-600 mb-4 focus:leading-relaxed">
               Allow your AI twin to run real-time voice and video interviews. Get instant feedback on tone, confidence, and behavioral soft skills.
             </p>
             <button 
               onClick={() => {
                 window.dispatchEvent(new CustomEvent('open-ai-assistant'));
               }}
               className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-colors"
             >
               Start Audio Engine
             </button>
          </div>
        </div>

        {/* Right Col - Simulators */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                <MonitorPlay className="text-indigo-600" /> Career Path Simulation Engine
              </h2>
              <p className="text-gray-500 font-medium mt-2">
                Simulate potential career outcomes based on acquiring new skills or changing domains. Discover expected salary growth and selection probabilities instantly.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 mb-8">
               {['Machine Learning', 'System Design', 'Web3 & Blockchain', 'Cloud Architecture'].map(skill => (
                 <button 
                   key={skill}
                   onClick={() => handleSimulate(skill)}
                   className="px-5 py-2.5 bg-indigo-50 hover:bg-indigo-600 hover:text-white text-indigo-700 font-bold text-sm rounded-xl transition-colors border border-indigo-100/50 hover:shadow-lg hover:shadow-indigo-500/20"
                 >
                   Simulate: Learn {skill}
                 </button>
               ))}
            </div>

            {simulation ? (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-2xl border border-emerald-100">
                <div className="flex flex-wrap items-center justify-between gap-6">
                  <div>
                    <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-widest mb-1">Simulated Trajectory</h4>
                    <p className="text-xl font-extrabold text-emerald-950">If you learn <span className="text-emerald-600">{simulation.skill}</span></p>
                  </div>
                  <div className="flex gap-4">
                    <div className="bg-white px-4 py-3 rounded-xl border border-emerald-100/50 shadow-sm">
                      <p className="text-xs text-gray-500 font-bold uppercase mb-0.5">Target Role</p>
                      <p className="font-extrabold text-gray-900">{simulation.role}</p>
                    </div>
                    <div className="bg-white px-4 py-3 rounded-xl border border-emerald-100/50 shadow-sm">
                      <p className="text-xs text-gray-500 font-bold uppercase mb-0.5">Salary Jump</p>
                      <p className="font-extrabold text-emerald-600">{simulation.salaryJump}</p>
                    </div>
                    <div className="bg-white px-4 py-3 rounded-xl border border-emerald-100/50 shadow-sm">
                      <p className="text-xs text-gray-500 font-bold uppercase mb-0.5">Selection Prob.</p>
                      <p className="font-extrabold text-blue-600">{simulation.probability}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <button onClick={simulateRandom} className="w-full p-8 border-2 border-dashed border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 rounded-2xl text-center transition-all bg-gray-50/50 group cursor-pointer">
                <Cpu size={32} className="mx-auto text-indigo-300 group-hover:text-indigo-500 mb-3 transition-colors" />
                <p className="font-bold text-gray-700 mb-1 group-hover:text-indigo-900 transition-colors">Awaiting Simulation Input</p>
                <p className="text-sm text-gray-500 font-medium">Select a skill above or <span className="text-indigo-600 underline">click here to test a random trajectory</span>.</p>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
               <h3 className="font-bold text-gray-900 text-lg mb-2">Anonymous Talent Mode</h3>
               <p className="text-sm text-gray-500 mb-4 focus:leading-relaxed">Hide your identity and bias triggers. Let recruiters bid on your pure skill-graph and simulated AI capabilities.</p>
               <label className="flex items-center gap-3 cursor-pointer select-none">
                 <div className="relative">
                   <input type="checkbox" className="sr-only peer" checked={isAnonymous} onChange={toggleAnonymous} />
                   <div className="block bg-gray-200 w-12 h-6 rounded-full peer-checked:bg-purple-600 transition-colors duration-300"></div>
                   <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full peer-checked:translate-x-6 transition-transform duration-300"></div>
                 </div>
                 <span className={`text-sm font-bold ${isAnonymous ? 'text-purple-700' : 'text-gray-700'}`}>
                   {isAnonymous ? 'Privacy-First Mode Active' : 'Enable Privacy-First Mode'}
                 </span>
               </label>
            </div>
            
            <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm">
               <h3 className="font-bold text-gray-900 text-lg mb-2">Career Gamification</h3>
               <div className="flex items-center gap-4 mb-4">
                 <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center font-black text-xl ring-4 ring-purple-100">L7</div>
                 <div>
                   <p className="text-xs font-bold text-gray-500 uppercase">Current Tier</p>
                   <p className="font-bold text-gray-900">Senior Architect Path</p>
                 </div>
               </div>
               <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                 <div className="h-full bg-purple-500 w-[60%]"></div>
               </div>
               <p className="text-xs text-gray-500 mt-2 text-right">4.2k / 7k XP to next tier</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
