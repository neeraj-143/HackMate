import React, { useEffect, useState } from 'react';
import { collection, getDocs, addDoc, query, where, deleteDoc, doc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { Search, Filter, Calendar, Trophy, Users, Sparkles, ExternalLink, CheckCircle2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { getHackathonMatch } from '../services/mlService';
import { formatDate, cn } from '../lib/utils';

export default function Hackathons() {
  const { profile } = useAuth();
  const [hackathons, setHackathons] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [registeringId, setRegisteringId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const hSnap = await getDocs(collection(db, 'hackathons'));
        const hData = hSnap.docs.map(doc => {
          const h = { id: doc.id, ...doc.data() } as any;
          const match = profile ? getHackathonMatch(profile.skills || [], profile.interests || [], h) : { score: 0, reasons: [] };
          return { ...h, match };
        });
        setHackathons(hData.sort((a, b) => b.match.score - a.match.score));

        if (profile) {
          const rQuery = query(collection(db, 'registrations'), where('uid', '==', profile.uid));
          const rSnap = await getDocs(rQuery);
          setRegistrations(rSnap.docs.map(doc => doc.data().hackathonId));
        }
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [profile]);

  const handleRegister = async (hackathonId: string) => {
    if (!profile) return;
    setRegisteringId(hackathonId);
    try {
      if (registrations.includes(hackathonId)) {
        // Unregister
        const q = query(collection(db, 'registrations'), where('uid', '==', profile.uid), where('hackathonId', '==', hackathonId));
        const snap = await getDocs(q);
        await deleteDoc(doc(db, 'registrations', snap.docs[0].id));
        setRegistrations(prev => prev.filter(id => id !== hackathonId));
      } else {
        // Register
        await addDoc(collection(db, 'registrations'), {
          uid: profile.uid,
          hackathonId,
          registeredAt: new Date().toISOString()
        });
        setRegistrations(prev => [...prev, hackathonId]);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'registrations');
    } finally {
      setRegisteringId(null);
    }
  };

  const filteredHackathons = hackathons.filter(h => {
    const matchesSearch = h.title.toLowerCase().includes(search.toLowerCase()) || h.domain.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || h.domain === filter || h.mode === filter;
    return matchesSearch && matchesFilter;
  });

  const domains = ['All', ...new Set(hackathons.map(h => h.domain))];

  return (
    <div className="space-y-8">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search hackathons, domains, skills..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 w-full md:w-auto">
          {domains.map(d => (
            <button
              key={d}
              onClick={() => setFilter(d)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all",
                filter === d 
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20" 
                  : "bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 text-gray-500 hover:border-indigo-500/50"
              )}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-80 bg-gray-100 dark:bg-white/5 rounded-3xl animate-pulse" />
            ))
          ) : (
            filteredHackathons.map((h, idx) => (
              <motion.div
                key={h.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: idx * 0.05 }}
                className="group bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl overflow-hidden hover:border-indigo-500/50 transition-all hover:shadow-2xl hover:shadow-indigo-500/5"
              >
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2 px-2 py-1 bg-indigo-500/10 text-indigo-500 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                      <Sparkles className="w-3 h-3" />
                      {h.match.score}% Match
                    </div>
                    <span className="text-xs text-gray-400 font-medium">{h.mode}</span>
                  </div>

                  <div>
                    <h3 className="text-xl font-bold group-hover:text-indigo-500 transition-colors mb-1">{h.title}</h3>
                    <p className="text-sm text-gray-500 line-clamp-2">{h.description}</p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {h.requiredSkills.slice(0, 3).map((s: string) => (
                      <span key={s} className="px-2 py-1 bg-gray-100 dark:bg-white/5 rounded-md text-[10px] font-medium text-gray-600 dark:text-gray-400">
                        {s}
                      </span>
                    ))}
                    {h.requiredSkills.length > 3 && <span className="text-[10px] text-gray-400">+{h.requiredSkills.length - 3} more</span>}
                  </div>

                  <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex gap-3">
                    <button 
                      onClick={() => handleRegister(h.id)}
                      disabled={registeringId === h.id}
                      className={cn(
                        "flex-1 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2",
                        registrations.includes(h.id)
                          ? "bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20"
                          : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/20"
                      )}
                    >
                      {registeringId === h.id ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : registrations.includes(h.id) ? (
                        <><CheckCircle2 className="w-5 h-5" /> Registered</>
                      ) : (
                        'Register Now'
                      )}
                    </button>
                    <button className="p-3 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl transition-all">
                      <ExternalLink className="w-5 h-5 text-gray-500" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
