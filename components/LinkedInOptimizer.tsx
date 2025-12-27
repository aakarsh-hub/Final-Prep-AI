import React, { useState } from 'react';
import { optimizeLinkedIn } from '../services/geminiService';
import { Linkedin, RefreshCw, ArrowRight, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const LinkedInOptimizer: React.FC = () => {
  const [profileText, setProfileText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleOptimize = async () => {
    if (!profileText.trim() || !targetRole.trim()) return;
    setLoading(true);
    const optimization = await optimizeLinkedIn(profileText, targetRole);
    setResult(optimization);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h2 className="text-3xl font-serif text-gray-900 dark:text-white">LinkedIn Profile Optimizer</h2>
        <p className="text-gray-500 dark:text-gray-400">Turn your profile into a recruiter magnet.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Panel */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 h-full flex flex-col">
            <div className="space-y-4 flex-1">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Role</label>
                <input
                  type="text"
                  className="w-full p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="e.g. Senior Marketing Manager"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Profile Content</label>
                <textarea
                  className="w-full h-64 p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-sky-500 outline-none resize-none text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="Paste your Headline, About section, or Experience descriptions here..."
                  value={profileText}
                  onChange={(e) => setProfileText(e.target.value)}
                />
              </div>
            </div>
            <button
              onClick={handleOptimize}
              disabled={loading || !profileText || !targetRole}
              className="w-full bg-sky-600 hover:bg-sky-700 text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-6"
            >
              {loading ? <RefreshCw className="animate-spin" size={20} /> : <ArrowRight size={20} />}
              Optimize Profile
            </button>
          </div>
        </div>

        {/* Results Panel */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden min-h-[600px] relative">
          {!result && !loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 p-8 text-center">
              <div className="w-16 h-16 bg-sky-50 dark:bg-sky-900/30 rounded-full flex items-center justify-center mb-4">
                <Linkedin size={32} className="text-sky-300 dark:text-sky-400" />
              </div>
              <p>Paste your content to see AI suggestions.</p>
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white dark:bg-gray-800 z-10">
              <div className="w-12 h-12 border-4 border-sky-200 dark:border-sky-800 border-t-sky-600 dark:border-t-sky-500 rounded-full animate-spin mb-4" />
              <p className="text-gray-600 dark:text-gray-300 font-medium animate-pulse">Optimizing for recruiters...</p>
            </div>
          )}

          {result && (
             <div className="h-full overflow-y-auto p-8 prose prose-sky dark:prose-invert max-w-none">
                <div className="flex items-center gap-2 mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
                    <User className="text-sky-600 dark:text-sky-400" />
                    <span className="font-bold text-gray-800 dark:text-white">Optimization Report</span>
                </div>
                <ReactMarkdown>{result}</ReactMarkdown>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LinkedInOptimizer;