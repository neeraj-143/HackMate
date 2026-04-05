import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { db, OperationType, handleFirestoreError } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { User, Mail, Code, Brain, Clock, Save, Loader2, CheckCircle2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../lib/utils';

const SKILL_OPTIONS = ['React', 'Node.js', 'Python', 'ML', 'UI/UX', 'Figma', 'Solidity', 'Web3', 'Flutter', 'Firebase', 'GCP', 'Java', 'C++', 'SQL'];
const INTEREST_OPTIONS = ['Fintech', 'SaaS', 'AI', 'Healthtech', 'Edtech', 'Blockchain', 'Crypto', 'Mobile', 'Social Good', 'Environment', 'E-commerce'];

export default function Profile() {
  const { profile, loading: authLoading } = useAuth();
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<any>(null);

  React.useEffect(() => {
    if (profile) setFormData(profile);
  }, [profile]);

  const handleUpdate = async () => {
    if (!profile || !formData) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', profile.uid), formData);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${profile.uid}`);
    } finally {
      setSaving(false);
    }
  };

  const toggleItem = (list: string[], item: string, field: string) => {
    const newList = list.includes(item) ? list.filter(i => i !== item) : [...list, item];
    setFormData({ ...formData, [field]: newList });
  };

  if (authLoading || !formData) return <div className="h-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold">My Profile</h2>
        <button
          onClick={handleUpdate}
          disabled={saving}
          className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold flex items-center gap-2 hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/20 active:scale-[0.98] disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : success ? <CheckCircle2 className="w-5 h-5" /> : <Save className="w-5 h-5" />}
          {saving ? 'Saving...' : success ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Basic Info */}
        <div className="md:col-span-1 space-y-6">
          <div className="p-8 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl text-center">
            <div className="w-24 h-24 rounded-3xl bg-gray-200 dark:bg-gray-800 mx-auto mb-4 overflow-hidden border-4 border-white dark:border-gray-700 shadow-xl">
              <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
            </div>
            <h3 className="text-xl font-bold">{formData.name}</h3>
            <p className="text-sm text-gray-500 mb-4">{formData.email}</p>
            <div className="flex justify-center gap-2">
              <span className="px-3 py-1 bg-indigo-500/10 text-indigo-500 rounded-full text-[10px] font-bold uppercase tracking-wider">{formData.experienceLevel}</span>
            </div>
          </div>

          <div className="p-6 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl space-y-4">
            <h4 className="font-bold flex items-center gap-2"><Clock className="w-4 h-4 text-orange-500" /> Availability</h4>
            <div className="space-y-2">
              <input 
                type="range" min="1" max="12" step="1" 
                value={formData.availability} 
                onChange={(e) => setFormData({ ...formData, availability: parseInt(e.target.value) })}
                className="w-full accent-indigo-600"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>1h/day</span>
                <span className="font-bold text-indigo-500">{formData.availability}h/day</span>
                <span>12h/day</span>
              </div>
            </div>
          </div>
        </div>

        {/* Skills & Interests */}
        <div className="md:col-span-2 space-y-6">
          <div className="p-8 bg-white dark:bg-[#0f0f0f] border border-gray-200 dark:border-gray-800 rounded-3xl space-y-6">
            <div className="space-y-4">
              <h4 className="text-lg font-bold flex items-center gap-2"><Code className="w-5 h-5 text-indigo-500" /> My Skills</h4>
              <div className="flex flex-wrap gap-2">
                {SKILL_OPTIONS.map(skill => (
                  <button
                    key={skill}
                    onClick={() => toggleItem(formData.skills, skill, 'skills')}
                    className={cn(
                      "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                      formData.skills.includes(skill)
                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/20"
                        : "bg-gray-100 dark:bg-white/5 text-gray-500 hover:border-indigo-500/50 border border-transparent"
                    )}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-lg font-bold flex items-center gap-2"><Brain className="w-5 h-5 text-purple-500" /> Domain Interests</h4>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map(interest => (
                  <button
                    key={interest}
                    onClick={() => toggleItem(formData.interests, interest, 'interests')}
                    className={cn(
                      "px-4 py-2 rounded-xl text-sm font-medium transition-all",
                      formData.interests.includes(interest)
                        ? "bg-purple-600 text-white shadow-lg shadow-purple-500/20"
                        : "bg-gray-100 dark:bg-white/5 text-gray-500 hover:border-purple-500/50 border border-transparent"
                    )}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-gray-800">
              <h4 className="text-lg font-bold">Experience Level</h4>
              <div className="grid grid-cols-3 gap-4">
                {['Beginner', 'Intermediate', 'Advanced'].map(level => (
                  <button
                    key={level}
                    onClick={() => setFormData({ ...formData, experienceLevel: level })}
                    className={cn(
                      "py-3 rounded-2xl text-sm font-bold border transition-all",
                      formData.experienceLevel === level
                        ? "bg-indigo-50 dark:bg-indigo-500/10 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                        : "bg-transparent border-gray-200 dark:border-gray-800 text-gray-500 hover:border-indigo-500/30"
                    )}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
