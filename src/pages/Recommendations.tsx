import React, { useEffect, useState } from 'react';
import { collection, getDocs, addDoc, query, where, deleteDoc, doc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { Sparkles, Trophy, Users, ArrowRight, Brain, Code, Zap, CheckCircle2, Loader2, UserPlus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import { getHackathonMatch, getTeammateMatch } from '../services/mlService';
import { formatDate, cn } from '../lib/utils';
import { Link } from 'react-router-dom';

export default function Recommendations() {
  const { profile } = useAuth();
  const [hackathons, setHackathons] = useState<any[]>([]);
  const [teammates, setTeammates] = useState<any[]>([]);
  const [registrations, setRegistrations] = useState<string[]>([]);
  const [sentRequests, setSentRequests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchData = async () => {
    if (!profile) return;
    try {
      const [hSnap, uSnap, rSnap, reqSnap] = await Promise.all([
        getDocs(collection(db, 'hackathons')),
        getDocs(collection(db, 'users')),
        getDocs(query(collection(db, 'registrations'), where('uid', '==', profile.uid))),
        getDocs(query(collection(db, 'requests'), where('fromUid', '==', profile.uid)))
      ]);

      const hData = hSnap.docs.map(doc => {
        const h = { id: doc.id, ...doc.data() };
        const match = getHackathonMatch(profile.skills || [], profile.interests || [], h);
        return { ...h, match };
      }).filter(h => h.match.score > 60).sort((a, b) => b.match.score - a.match.score);

      const uData = uSnap.docs.map(doc => {
        const u = { id: doc.id, ...doc.data() } as any;
        const match = getTeammateMatch(profile.skills || [], u);
        return { ...u, match };
      }).filter(u => u.uid !== profile?.uid && u.match.score > 70).sort((a, b) => b.match.score - a.match.score);

      setHackathons(hData);
      setTeammates(uData);
      setRegistrations(rSnap.docs.map(d => d.data().hackathonId));
      setSentRequests(reqSnap.docs.map(d => d.data().toUid));
    } catch (error) {
      console.error("Fetch Recommendations Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [profile]);

  const handleRegister = async (hackathonId: string) => {
    if (!profile) return;
    setProcessingId(hackathonId);
    try {
      if (registrations.includes(hackathonId)) {
        const q = query(collection(db, 'registrations'), where('uid', '==', profile.uid), where('hackathonId', '==', hackathonId));
        const snap = await getDocs(q);
        await deleteDoc(doc(db, 'registrations', snap.docs[0].id));
        setRegistrations(prev => prev.filter(id => id !== hackathonId));
      } else {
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
      setProcessingId(null);
    }
  };

  const handleSendRequest = async (toUid: string) => {
    if (!profile) return;
    setProcessingId(toUid);
    try {
      await addDoc(collection(db, 'requests'), {
        fromUid: profile.uid,
        toUid,
        status: 'pending',
        message: `Hey! I saw your profile on HackMate recommendations and I think we'd be a great team!`,
        createdAt: new Date().toISOString()
      });
      setSentRequests(prev => [...prev, toUid]);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'requests');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-12">
      {/* Header */}
      <section className="text-center space-y-4 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 text-indigo-500 rounded-full border border-indigo-500/20 mb-2">
          <Sparkles className="w-4 h-4" />
          <span className="text-sm font-bold uppercase tracking-wider">AI Powered Insights</span>
        </div>
        <h1 className="text-4xl font-bold tracking-tight">Personalized for You</h1>
        <p className="text-gray-500 text-lg">Our ML models analyzed your profile to find the best hackathons and teammates for your next win.</p>
      </section>

      {/* Top Hackathons */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Trophy className="w-6 h-6 text-indigo-500" /> Top Hackathon Matches
          </h2>
          <Link to="/hackathons" className="text-indigo-500 font-semibold flex items-center gap-1 hover:underline">
            Browse All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {loading ? (
            [1, 2].map(i => <div key={i} className="h-64 bg-gray-100 dark:bg-white/5 rounded-3xl animate-pulse" />)
          ) : (
            hackathons.slice(0, 2).map((h, idx) => (
              <motion.div
                key={h.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="p-8 bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-[2.5rem] text-white relative overflow-hidden group shadow-2xl shadow-indigo-500/20"
              >
                <div className="relative z-10 space-y-6">
                  <div className="flex justify-between items-start">
                    <div className="px-4 py-2 bg-white/20 backdrop-blur-md rounded-2xl text-xs font-bold uppercase tracking-widest flex items-center gap-2">
                      <Zap className="w-4 h-4" /> {h.match.score}% Match
                    </div>
                    <span className="text-sm font-medium opacity-80">{h.mode}</span>
                  </div>
                  <div>
                    <h3 className="text-3xl font-bold mb-2">{h.title}</h3>
                    <p className="text-indigo-100 line-clamp-2 text-sm opacity-90">{h.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {h.requiredSkills.map((s: string) => (
                      <span key={s} className="px-3 py-1.5 bg-white/10 rounded-xl text-xs font-bold border border-white/10">
                        {s}
                      </span>
                    ))}
                  </div>
                  <div className="pt-4 flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-[10px] uppercase font-bold opacity-60">Why it matches</p>
                      <p className="text-xs font-medium">{h.match.reasons[0]}</p>
                    </div>
                    <button 
                      onClick={() => handleRegister(h.id)}
                      disabled={processingId === h.id}
                      className={cn(
                        "px-6 py-3 rounded-xl font-bold transition-all active:scale-95 flex items-center gap-2",
                        registrations.includes(h.id) 
                          ? "bg-green-500 text-white" 
                          : "bg-white text-indigo-600 hover:bg-indigo-50"
                      )}
                    >
                      {processingId === h.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : registrations.includes(h.id) ? (
                        <><CheckCircle2 className="w-4 h-4" /> Registered</>
                      ) : (
                        "Apply Now"
                      )}
                    </button>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl group-hover:scale-110 transition-transform duration-500" />
              </motion.div>
            ))
          )}
        </div>
      </section>

      {/* Top Teammates */}
      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <Users className="w-6 h-6 text-purple-500" /> Recommended Teammates
          </h2>
          <Link to="/teams" className="text-purple-500 font-semibold flex items-center gap-1 hover:underline">
            Find More <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            [1, 2, 3, 4].map(i => <div key={i} className="h-72 bg-gray-100 dark:bg-white/5 rounded-3xl animate-pulse" />)
          ) : (
            teammates.slice(0, 4).map((u, idx) => (
              <motion.div
                key={u.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="p-6 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl text-center space-y-4 hover:border-purple-500/50 transition-all group"
              >
                <div className="relative inline-block">
                  <div className="w-20 h-20 rounded-3xl bg-gray-200 dark:bg-gray-800 mx-auto overflow-hidden border-4 border-white dark:border-gray-700 shadow-xl group-hover:scale-105 transition-transform">
                    <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-purple-600 text-white rounded-2xl flex items-center justify-center font-bold text-xs shadow-lg border-4 border-white dark:border-[#0f0f0f]">
                    {u.match.score}%
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-lg">{u.name}</h4>
                  <p className="text-xs text-gray-500">{u.experienceLevel}</p>
                </div>
                <div className="flex flex-wrap justify-center gap-1.5">
                  {u.skills.slice(0, 2).map((s: string) => (
                    <span key={s} className="px-2 py-1 bg-purple-500/10 text-purple-500 rounded-lg text-[10px] font-bold">
                      {s}
                    </span>
                  ))}
                </div>
                <div className="pt-2">
                  <button 
                    onClick={() => handleSendRequest(u.uid)}
                    disabled={sentRequests.includes(u.uid) || processingId === u.uid}
                    className={cn(
                      "w-full py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2",
                      sentRequests.includes(u.uid)
                        ? "bg-green-500/10 text-green-500 cursor-default"
                        : "bg-gray-100 dark:bg-white/5 hover:bg-purple-600 hover:text-white"
                    )}
                  >
                    {processingId === u.uid ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : sentRequests.includes(u.uid) ? (
                      <><CheckCircle2 className="w-3 h-3" /> Request Sent</>
                    ) : (
                      <><UserPlus className="w-3 h-3" /> Connect</>
                    )}
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
