import React, { useState } from 'react';
import { estimateSalary } from '../services/geminiService';
import { Calculator, DollarSign, MapPin, Briefcase, RefreshCw, ArrowRight, Building2, GraduationCap } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const SalaryCalculator: React.FC = () => {
  const [role, setRole] = useState('');
  const [location, setLocation] = useState('');
  const [experience, setExperience] = useState('Mid-Level (3-5 yrs)');
  const [industry, setIndustry] = useState('Technology');
  const [education, setEducation] = useState("Bachelor's Degree");
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);

  const handleEstimate = async () => {
    if (!role.trim() || !location.trim()) return;
    setLoading(true);
    const estimate = await estimateSalary(role, location, experience, industry, education);
    setResult(estimate);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h2 className="text-3xl font-serif text-gray-900 dark:text-white">AI Salary Calculator</h2>
        <p className="text-gray-500 dark:text-gray-400">Get advanced, data-backed salary estimates based on your full profile.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Panel */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
                <div className="relative">
                    <Briefcase size={16} className="absolute left-3 top-3.5 text-gray-400" />
                    <input
                    type="text"
                    className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="e.g. Data Scientist"
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Location</label>
                <div className="relative">
                    <MapPin size={16} className="absolute left-3 top-3.5 text-gray-400" />
                    <input
                    type="text"
                    className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="e.g. New York, NY"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Industry</label>
                <div className="relative">
                    <Building2 size={16} className="absolute left-3 top-3.5 text-gray-400" />
                    <select
                      className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-gray-900 dark:text-white appearance-none"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                    >
                      <option>Technology</option>
                      <option>Finance & Banking</option>
                      <option>Healthcare</option>
                      <option>Retail & E-commerce</option>
                      <option>Manufacturing</option>
                      <option>Consulting</option>
                      <option>Media & Entertainment</option>
                      <option>Government / Public Sector</option>
                      <option>Education</option>
                      <option>Real Estate</option>
                    </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Experience Level</label>
                <select
                  className="w-full p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-gray-900 dark:text-white"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                >
                  <option>Entry Level (0-2 yrs)</option>
                  <option>Mid-Level (3-5 yrs)</option>
                  <option>Senior (5-8 yrs)</option>
                  <option>Lead/Staff (8+ yrs)</option>
                  <option>Executive (VP/C-Level)</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Education</label>
                <div className="relative">
                    <GraduationCap size={16} className="absolute left-3 top-3.5 text-gray-400" />
                    <select
                      className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-gray-900 dark:text-white appearance-none"
                      value={education}
                      onChange={(e) => setEducation(e.target.value)}
                    >
                      <option>High School / GED</option>
                      <option>Associate Degree</option>
                      <option>Bachelor's Degree</option>
                      <option>Master's Degree / MBA</option>
                      <option>Ph.D. / Doctorate</option>
                    </select>
                </div>
              </div>

              <button
                onClick={handleEstimate}
                disabled={loading || !role || !location}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3 rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-4 shadow-lg hover:shadow-teal-500/30"
              >
                {loading ? <RefreshCw className="animate-spin" size={20} /> : <Calculator size={20} />}
                Calculate
              </button>
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden min-h-[600px] relative">
          {!result && !loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 p-8 text-center">
              <div className="w-20 h-20 bg-teal-50 dark:bg-teal-900/20 rounded-full flex items-center justify-center mb-6">
                <DollarSign size={40} className="text-teal-300 dark:text-teal-500" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Ready to Estimate</h3>
              <p className="max-w-xs mx-auto">Enter your role, location, industry, and education to generate a personalized salary report.</p>
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white dark:bg-gray-800 z-10">
              <div className="w-16 h-16 border-4 border-teal-200 dark:border-teal-800 border-t-teal-600 dark:border-t-teal-500 rounded-full animate-spin mb-4" />
              <p className="text-gray-600 dark:text-gray-300 font-medium animate-pulse">Analyzing market data...</p>
            </div>
          )}

          {result && (
             <div className="h-full overflow-y-auto p-8 prose prose-teal dark:prose-invert max-w-none">
                <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
                    <div className="bg-teal-100 dark:bg-teal-900/30 p-2 rounded-lg text-teal-600 dark:text-teal-400">
                        <DollarSign size={24} />
                    </div>
                    <div>
                        <span className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Report For</span>
                        <span className="font-bold text-xl text-gray-900 dark:text-white">{role} in {location}</span>
                    </div>
                </div>
                <ReactMarkdown>{result}</ReactMarkdown>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SalaryCalculator;