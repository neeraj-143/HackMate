import React, { useEffect, useState } from 'react';
import { collection, getDocs, addDoc, query, where } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { Search, UserPlus, Sparkles, Code, Brain, Palette, Globe, CheckCircle2, Loader2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { getTeammateMatch } from '../services/mlService';
import { cn } from '../lib/utils';

export default function TeamFinder() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<any[]>([]);
  const [sentRequests, setSentRequests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestingId, setRequestingId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const uSnap = await getDocs(collection(db, 'users'));
        const data = uSnap.docs
          .map(doc => {
            const u = { id: doc.id, ...doc.data() } as any;
            const match = profile ? getTeammateMatch(profile.skills || [], u) : { score: 0, reasons: [] };
            return { ...u, match };
          })
          .filter(u => u.uid !== profile?.uid);
        setUsers(data.sort((a, b) => b.match.score - a.match.score));

        if (profile) {
          const rQuery = query(collection(db, 'requests'), where('fromUid', '==', profile.uid));
          const rSnap = await getDocs(rQuery);
          setSentRequests(rSnap.docs.map(doc => doc.data().toUid));
        }
      } catch (error) {
        console.error("Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    if (profile) fetchData();
  }, [profile]);

  const handleSendRequest = async (toUid: string) => {
    if (!profile) return;
    setRequestingId(toUid);
    try {
      await addDoc(collection(db, 'requests'), {
        fromUid: profile.uid,
        toUid,
        status: 'pending',
        message: `Hey! I saw your profile on HackMate and I think we'd be a great team for upcoming hackathons.`,
        createdAt: new Date().toISOString()
      });
      setSentRequests(prev => [...prev, toUid]);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'requests');
    } finally {
      setRequestingId(null);
    }
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(search.toLowerCase()) || 
    u.skills.some((s: string) => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Search by name or skill..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
          />
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 text-indigo-500 rounded-xl border border-indigo-500/20">
          <Sparkles className="w-4 h-4" />
          <span className="text-sm font-semibold">AI Matchmaking Enabled</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout">
          {loading ? (
            [1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="h-64 bg-gray-100 dark:bg-white/5 rounded-3xl animate-pulse" />
            ))
          ) : (
            filteredUsers.map((u, idx) => (
              <motion.div
                key={u.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: idx * 0.05 }}
                className="bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl p-6 hover:border-indigo-500/50 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-gray-200 dark:bg-gray-800 overflow-hidden border-2 border-white dark:border-gray-700 shadow-lg">
                      <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{u.name}</h3>
                      <p className="text-xs text-gray-500">{u.experienceLevel} • {u.availability}h/day</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end">
                    <div className="text-indigo-500 font-bold text-xl">{u.match.score}%</div>
                    <div className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">Match</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap gap-1.5">
                    {u.skills.map((s: string) => (
                      <span key={s} className="px-2 py-1 bg-gray-100 dark:bg-white/5 rounded-lg text-[10px] font-medium text-gray-600 dark:text-gray-400 flex items-center gap-1">
                        <Code className="w-3 h-3" /> {s}
                      </span>
                    ))}
                  </div>

                  <div className="p-3 bg-indigo-50 dark:bg-indigo-500/5 rounded-xl border border-indigo-100 dark:border-indigo-500/10">
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium flex items-center gap-2">
                      <Brain className="w-3 h-3" /> {u.match.reasons[0]}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <button 
                      onClick={() => handleSendRequest(u.uid)}
                      disabled={requestingId === u.uid || sentRequests.includes(u.uid)}
                      className={cn(
                        "flex-1 py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 shadow-lg active:scale-[0.98]",
                        sentRequests.includes(u.uid)
                          ? "bg-green-500/10 text-green-600 dark:text-green-400 border border-green-500/20"
                          : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-500/20"
                      )}
                    >
                      {requestingId === u.uid ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : sentRequests.includes(u.uid) ? (
                        <><CheckCircle2 className="w-5 h-5" /> Sent</>
                      ) : (
                        <><UserPlus className="w-5 h-5" /> Connect</>
                      )}
                    </button>
                    <button className="p-3 bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 rounded-xl transition-all border border-gray-200 dark:border-gray-800">
                      <MessageSquare className="w-5 h-5 text-gray-500" />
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
