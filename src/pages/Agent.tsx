import React, { useState, useEffect } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Sparkles, Send, Brain, Calendar, CheckCircle2, Lightbulb, Rocket, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateRoadmap } from '../services/agentService';
import { useAuth } from '../hooks/useAuth';
import ReactMarkdown from 'react-markdown';
import { cn } from '../lib/utils';

export default function Agent() {
  const { profile } = useAuth();
  const [hackathons, setHackathons] = useState<any[]>([]);
  const [selectedHackathon, setSelectedHackathon] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<any>(null);

  useEffect(() => {
    const fetchHackathons = async () => {
      const querySnapshot = await getDocs(collection(db, 'hackathons'));
      setHackathons(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchHackathons();
  }, []);

  const handleGenerate = async () => {
    if (!selectedHackathon || !profile) return;
    setLoading(true);
    const result = await generateRoadmap(selectedHackathon, profile.skills || []);
    setRoadmap(result);
    setLoading(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[calc(100vh-160px)]">
      {/* Sidebar: Selection */}
      <div className="lg:col-span-1 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl p-6 flex flex-col gap-6 overflow-y-auto">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Brain className="text-white w-6 h-6" />
          </div>
          <h3 className="text-xl font-bold">AI Assistant</h3>
        </div>
        
        <p className="text-sm text-gray-500">Select a hackathon to generate a personalized preparation roadmap and project ideas.</p>

        <div className="space-y-3 flex-1">
          {hackathons.map(h => (
            <button
              key={h.id}
              onClick={() => setSelectedHackathon(h)}
              className={cn(
                "w-full p-4 rounded-2xl text-left border transition-all",
                selectedHackathon?.id === h.id 
                  ? "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-500/50 text-indigo-600 dark:text-indigo-400" 
                  : "bg-gray-50 dark:bg-white/5 border-transparent hover:border-indigo-500/30"
              )}
            >
              <h4 className="font-bold text-sm mb-1">{h.title}</h4>
              <p className="text-[10px] uppercase tracking-wider font-bold opacity-60">{h.domain}</p>
            </button>
          ))}
        </div>

        <button
          onClick={handleGenerate}
          disabled={!selectedHackathon || loading}
          className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 transition-all disabled:opacity-50 active:scale-[0.98]"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
          Generate Roadmap
        </button>
      </div>

      {/* Main Content: Roadmap */}
      <div className="lg:col-span-2 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl p-8 overflow-y-auto relative">
        <AnimatePresence mode="wait">
          {!roadmap && !loading ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-center space-y-4"
            >
              <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 rounded-full flex items-center justify-center mb-4">
                <Rocket className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-400">Ready to start?</h3>
              <p className="text-gray-500 max-w-xs">Select a hackathon from the sidebar and let the AI agent build your success path.</p>
            </motion.div>
          ) : loading ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="h-full flex flex-col items-center justify-center text-center space-y-6"
            >
              <div className="relative">
                <div className="w-24 h-24 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
                <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 text-indigo-500 animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold">Analyzing Hackathon Theme...</h3>
                <p className="text-gray-500 animate-pulse">Generating personalized tasks and project ideas based on your skills.</p>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-10"
            >
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-6">
                <div>
                  <h2 className="text-3xl font-bold mb-1">{selectedHackathon?.title}</h2>
                  <p className="text-indigo-500 font-medium">7-Day Preparation Roadmap</p>
                </div>
                <div className="px-4 py-2 bg-green-500/10 text-green-500 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Optimized
                </div>
              </div>

              {/* Roadmap Timeline */}
              <div className="space-y-8">
                {roadmap.roadmap?.map((day: any, idx: number) => (
                  <div key={idx} className="flex gap-6 relative">
                    {idx !== roadmap.roadmap.length - 1 && (
                      <div className="absolute left-5 top-10 bottom-0 w-0.5 bg-gray-100 dark:bg-gray-800" />
                    )}
                    <div className="w-10 h-10 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-sm z-10 shadow-lg shadow-indigo-500/20 shrink-0">
                      {day.day}
                    </div>
                    <div className="space-y-3 pb-8">
                      <h4 className="text-xl font-bold">{day.title}</h4>
                      <ul className="space-y-2">
                        {day.tasks.map((task: string, tIdx: number) => (
                          <li key={tIdx} className="flex items-center gap-3 text-gray-600 dark:text-gray-400 text-sm">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                            {task}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>

              {/* Project Ideas & Tech Stack */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-6 bg-indigo-50 dark:bg-indigo-500/5 rounded-3xl border border-indigo-100 dark:border-indigo-500/10">
                  <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Lightbulb className="w-5 h-5 text-indigo-500" /> Project Ideas
                  </h4>
                  <ul className="space-y-3">
                    {roadmap.projectIdeas?.map((idea: string, idx: number) => (
                      <li key={idx} className="text-sm text-gray-600 dark:text-gray-400 bg-white dark:bg-white/5 p-3 rounded-xl border border-indigo-100/50 dark:border-indigo-500/10">
                        {idea}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-6 bg-purple-50 dark:bg-purple-500/5 rounded-3xl border border-purple-100 dark:border-purple-500/10">
                  <h4 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Rocket className="w-5 h-5 text-purple-500" /> Recommended Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {roadmap.techStack?.map((tech: string, idx: number) => (
                      <span key={idx} className="px-3 py-1.5 bg-white dark:bg-white/5 rounded-xl text-xs font-bold text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-500/10">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
