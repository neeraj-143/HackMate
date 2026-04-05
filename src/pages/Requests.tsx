import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where, updateDoc, doc, deleteDoc } from 'firebase/firestore';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { useAuth } from '../hooks/useAuth';
import { Check, X, Clock, User, ArrowUpRight, ArrowDownLeft, Loader2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/utils';

export default function Requests() {
  const { profile } = useAuth();
  const [incoming, setIncoming] = useState<any[]>([]);
  const [outgoing, setOutgoing] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchRequests = async () => {
    if (!profile) return;
    try {
      // Incoming
      const inQuery = query(collection(db, 'requests'), where('toUid', '==', profile.uid));
      const inSnap = await getDocs(inQuery);
      
      // Outgoing
      const outQuery = query(collection(db, 'requests'), where('fromUid', '==', profile.uid));
      const outSnap = await getDocs(outQuery);

      // Fetch user details for each request
      const uSnap = await getDocs(collection(db, 'users'));
      const users = uSnap.docs.reduce((acc: any, d) => {
        acc[d.data().uid] = d.data();
        return acc;
      }, {});

      setIncoming(inSnap.docs.map(d => ({ id: d.id, ...d.data(), user: users[d.data().fromUid] })));
      setOutgoing(outSnap.docs.map(d => ({ id: d.id, ...d.data(), user: users[d.data().toUid] })));
    } catch (error) {
      console.error("Fetch Requests Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [profile]);

  const handleAction = async (requestId: string, status: 'accepted' | 'rejected' | 'deleted') => {
    setProcessingId(requestId);
    try {
      if (status === 'deleted') {
        await deleteDoc(doc(db, 'requests', requestId));
      } else {
        await updateDoc(doc(db, 'requests', requestId), { status });
      }
      await fetchRequests();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, 'requests');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-12">
      <div className="space-y-2">
        <h2 className="text-3xl font-bold">Collaboration Requests</h2>
        <p className="text-gray-500">Manage your team invites and outgoing requests.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Incoming */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <ArrowDownLeft className="w-5 h-5 text-green-500" /> Incoming Requests
          </h3>
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {incoming.length === 0 ? (
                <div className="p-8 bg-gray-100 dark:bg-white/5 rounded-3xl text-center text-gray-500 border border-dashed border-gray-300 dark:border-gray-800">
                  No incoming requests yet.
                </div>
              ) : (
                incoming.map(req => (
                  <motion.div
                    key={req.id}
                    layout
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-6 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img src={req.user?.avatar} className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <p className="font-bold">{req.user?.name}</p>
                          <p className="text-xs text-gray-500">{req.user?.experienceLevel}</p>
                        </div>
                      </div>
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        req.status === 'pending' ? "bg-orange-500/10 text-orange-500" :
                        req.status === 'accepted' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                      )}>
                        {req.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 italic">"{req.message}"</p>
                    {req.status === 'pending' && (
                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => handleAction(req.id, 'accepted')}
                          disabled={!!processingId}
                          className="flex-1 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                        >
                          {processingId === req.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Check className="w-4 h-4" /> Accept</>}
                        </button>
                        <button
                          onClick={() => handleAction(req.id, 'rejected')}
                          disabled={!!processingId}
                          className="flex-1 py-2 bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-400 rounded-xl text-sm font-bold hover:bg-gray-200 dark:hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                        >
                          <X className="w-4 h-4" /> Decline
                        </button>
                      </div>
                    )}
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Outgoing */}
        <div className="space-y-6">
          <h3 className="text-xl font-bold flex items-center gap-2">
            <ArrowUpRight className="w-5 h-5 text-indigo-500" /> Outgoing Requests
          </h3>
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {outgoing.length === 0 ? (
                <div className="p-8 bg-gray-100 dark:bg-white/5 rounded-3xl text-center text-gray-500 border border-dashed border-gray-300 dark:border-gray-800">
                  You haven't sent any requests.
                </div>
              ) : (
                outgoing.map(req => (
                  <motion.div
                    key={req.id}
                    layout
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="p-6 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl space-y-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <img src={req.user?.avatar} className="w-10 h-10 rounded-xl object-cover" />
                        <div>
                          <p className="font-bold">{req.user?.name}</p>
                          <p className="text-xs text-gray-500">{req.user?.experienceLevel}</p>
                        </div>
                      </div>
                      <span className={cn(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                        req.status === 'pending' ? "bg-orange-500/10 text-orange-500" :
                        req.status === 'accepted' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                      )}>
                        {req.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Clock className="w-3 h-3" /> Sent {new Date(req.createdAt).toLocaleDateString()}
                      </div>
                      <button
                        onClick={() => handleAction(req.id, 'deleted')}
                        className="text-xs text-red-500 font-bold hover:underline"
                      >
                        Cancel Request
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
