import React, { useState } from 'react';
import { generateInterviewQuestions } from '../services/geminiService';
import { BookOpen, RefreshCw, ArrowRight, List } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const InterviewQuestions: React.FC = () => {
  const [role, setRole] = useState('');
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!role.trim() || !topic.trim()) return;
    setLoading(true);
    const questions = await generateInterviewQuestions(role, topic, difficulty);
    setResult(questions);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h2 className="text-3xl font-serif text-gray-900 dark:text-white">Interview Questions Bank</h2>
        <p className="text-gray-500 dark:text-gray-400">Generate targeted questions to practice for your specific role.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Job Role</label>
                <input
                  type="text"
                  className="w-full p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="e.g. Product Manager"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Focus Topic</label>
                <input
                  type="text"
                  className="w-full p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-gray-900 dark:text-white placeholder-gray-400"
                  placeholder="e.g. System Design, Leadership"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Difficulty</label>
                <select
                  className="w-full p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 outline-none text-gray-900 dark:text-white"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                >
                  <option>Beginner</option>
                  <option>Intermediate</option>
                  <option>Advanced</option>
                  <option>Expert</option>
                </select>
              </div>
              <button
                onClick={handleGenerate}
                disabled={loading || !role || !topic}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-4"
              >
                {loading ? <RefreshCw className="animate-spin" size={20} /> : <ArrowRight size={20} />}
                Generate Questions
              </button>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden min-h-[500px] relative">
          {!result && !loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 p-8 text-center">
              <div className="w-16 h-16 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center mb-4">
                <List size={32} className="text-green-300 dark:text-green-500" />
              </div>
              <p>Enter details and click generate to see questions.</p>
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white dark:bg-gray-800 z-10">
              <div className="w-12 h-12 border-4 border-green-200 dark:border-green-800 border-t-green-600 dark:border-t-green-500 rounded-full animate-spin mb-4" />
              <p className="text-gray-600 dark:text-gray-300 font-medium animate-pulse">Curating questions...</p>
            </div>
          )}

          {result && (
             <div className="h-full overflow-y-auto p-8 prose prose-green dark:prose-invert max-w-none">
                <div className="flex items-center gap-2 mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
                    <BookOpen className="text-green-600 dark:text-green-400" />
                    <span className="font-bold text-gray-800 dark:text-white">Generated Questions</span>
                </div>
                <ReactMarkdown>{result}</ReactMarkdown>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InterviewQuestions;