import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, limit, where } from 'firebase/firestore';
import { db } from '../firebase';
import { Trophy, Users, Calendar, ArrowRight, Sparkles, TrendingUp, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth, seedDatabase } from '../hooks/useAuth';
import { formatDate, cn } from '../lib/utils';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const chartData = [
  { name: 'Jan', value: 400 },
  { name: 'Feb', value: 300 },
  { name: 'Mar', value: 600 },
  { name: 'Apr', value: 800 },
  { name: 'May', value: 500 },
  { name: 'Jun', value: 900 },
];

export default function Dashboard() {
  const { profile, loading: authLoading } = useAuth();
  const [hackathons, setHackathons] = useState<any[]>([]);
  const [stats, setStats] = useState({
    registrations: 0,
    requests: 0,
    matches: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading || !profile) return;
    
    const fetchData = async () => {
      try {
        await seedDatabase();
        
        // Fetch Hackathons
        const hQuery = query(collection(db, 'hackathons'), limit(3));
        const hSnap = await getDocs(hQuery);
        setHackathons(hSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));

        // Fetch Registrations Count
        const rQuery = query(collection(db, 'registrations'), where('uid', '==', profile.uid));
        const rSnap = await getDocs(rQuery);
        
        // Fetch Requests Count
        const reqQuery = query(collection(db, 'requests'), where('toUid', '==', profile.uid), where('status', '==', 'pending'));
        const reqSnap = await getDocs(reqQuery);

        setStats({
          registrations: rSnap.size,
          requests: reqSnap.size,
          matches: (profile.skills?.length || 0) * 12 || 85 
        });
      } catch (error) {
        console.error("Dashboard Fetch Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [authLoading, profile]);

  const statCards = [
    { label: 'Registered Hackathons', value: stats.registrations.toString(), icon: Trophy, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    { label: 'Pending Requests', value: stats.requests.toString(), icon: MessageSquare, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    { label: 'Match Accuracy', value: `${stats.matches}%`, icon: Sparkles, color: 'text-green-500', bg: 'bg-green-500/10' },
    { label: 'Upcoming Deadlines', value: '3', icon: Calendar, color: 'text-purple-500', bg: 'bg-purple-500/10' },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <section className="flex flex-col md:flex-row items-center justify-between gap-6 p-8 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl text-white shadow-xl shadow-indigo-500/20 relative overflow-hidden">
        <div className="relative z-10 space-y-4 max-w-xl">
          <h1 className="text-4xl font-bold tracking-tight">Welcome back, {profile?.name?.split(' ')[0] || 'Hacker'}! 👋</h1>
          <p className="text-indigo-100 text-lg">You have 3 hackathons matching your skills this week. Ready to build something amazing?</p>
          <div className="flex gap-4 pt-2">
            <Link to="/recommendations" className="px-6 py-3 bg-white text-indigo-600 font-semibold rounded-xl hover:bg-indigo-50 transition-all flex items-center gap-2">
              View Recommendations <Sparkles className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-20 -mt-20 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-400/20 rounded-full -ml-10 -mb-10 blur-2xl" />
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="p-6 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl hover:border-indigo-500/50 transition-all group"
          >
            <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110", stat.bg)}>
              <stat.icon className={cn("w-6 h-6", stat.color)} />
            </div>
            <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            <h3 className="text-2xl font-bold mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Participation Chart */}
        <div className="lg:col-span-2 p-8 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xl font-bold">Participation Trend</h3>
              <p className="text-sm text-gray-500">Your hackathon activity over time</p>
            </div>
            <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 text-green-500 rounded-full text-xs font-bold">
              <TrendingUp className="w-3 h-3" /> +12%
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.1} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '12px', color: '#fff' }}
                  itemStyle={{ color: '#6366f1' }}
                />
                <Area type="monotone" dataKey="value" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Upcoming Hackathons */}
        <div className="p-6 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold">Upcoming</h3>
            <Link to="/hackathons" className="text-sm text-indigo-500 hover:underline flex items-center gap-1">
              View All <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-4">
            {loading ? (
              [1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-100 dark:bg-white/5 rounded-2xl animate-pulse" />)
            ) : (
              hackathons.map((h) => (
                <div key={h.id} className="p-4 bg-gray-50 dark:bg-white/5 rounded-2xl border border-transparent hover:border-indigo-500/30 transition-all group">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold group-hover:text-indigo-500 transition-colors">{h.title}</h4>
                    <span className="text-[10px] px-2 py-0.5 bg-indigo-500/10 text-indigo-500 rounded-full font-bold uppercase tracking-wider">
                      {h.mode}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-gray-500">
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {formatDate(h.deadline)}</span>
                    <span className="flex items-center gap-1"><Trophy className="w-3 h-3" /> {h.prize}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
