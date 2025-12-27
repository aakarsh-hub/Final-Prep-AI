import React, { useState, useRef } from 'react';
import { optimizeResume } from '../services/geminiService';
import { Upload, FileText, CheckCircle, AlertCircle, ArrowRight, X, FileCheck } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

const ResumeOptimizer: React.FC = () => {
  const [resumeText, setResumeText] = useState('');
  const [resumeFile, setResumeFile] = useState<{ name: string; type: string; data: string } | null>(null);
  const [jobDesc, setJobDesc] = useState('');
  const [result, setResult] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Simple validation
    const validTypes = ['application/pdf', 'text/plain'];
    if (!validTypes.includes(file.type)) {
      alert("Please upload a PDF or Text file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data URL prefix (e.g., "data:application/pdf;base64,")
      const base64Data = base64String.split(',')[1];
      
      setResumeFile({
        name: file.name,
        type: file.type,
        data: base64Data
      });
      setResumeText(''); // Clear text input if file is uploaded
    };
    reader.readAsDataURL(file);
  };

  const removeFile = () => {
    setResumeFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleOptimize = async () => {
    if ((!resumeText.trim() && !resumeFile) || !jobDesc.trim()) return;
    setLoading(true);
    setStep(2); // Move to results view placeholder while loading
    
    const analysis = await optimizeResume(
        resumeText, 
        jobDesc, 
        resumeFile ? { mimeType: resumeFile.type, data: resumeFile.data } : undefined
    );
    
    setResult(analysis);
    setLoading(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h2 className="text-3xl font-serif text-gray-900 dark:text-white">AI Resume Optimizer</h2>
        <p className="text-gray-500 dark:text-gray-400">Tailor your resume to any job description in seconds.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className={`space-y-6 ${step === 2 && 'hidden lg:block'}`}>
          
          {/* Resume Input Block */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="text-orange-600" size={20} />
                <h3 className="font-semibold text-gray-800 dark:text-white">1. Upload Resume</h3>
              </div>
              {resumeFile ? (
                  <button onClick={removeFile} className="text-xs text-red-500 hover:underline">Remove</button>
              ) : (
                  <span className="text-xs text-gray-400">PDF or TXT</span>
              )}
            </div>

            {!resumeFile ? (
              <div className="space-y-4">
                  {/* File Upload Zone */}
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group"
                  >
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept=".pdf,.txt" 
                        onChange={handleFileUpload}
                    />
                    <Upload className="text-gray-400 group-hover:text-orange-500 mb-2 transition-colors" size={28} />
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Click to upload resume</p>
                    <p className="text-xs text-gray-400">Supported formats: PDF, TXT</p>
                  </div>

                  <div className="relative flex items-center py-2">
                    <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
                    <span className="flex-shrink-0 mx-4 text-gray-400 text-xs uppercase">Or paste text</span>
                    <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
                  </div>

                  <textarea
                    className="w-full h-32 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-orange-500 text-sm resize-none text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="Paste raw resume text here..."
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                  />
              </div>
            ) : (
                <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-100 dark:border-orange-900/30 rounded-xl p-4 flex items-center gap-3">
                    <div className="bg-white dark:bg-gray-800 p-2 rounded-lg text-orange-600">
                        <FileCheck size={24} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-900 dark:text-white truncate">{resumeFile.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Ready for analysis</p>
                    </div>
                    <button onClick={removeFile} className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors">
                        <X size={18} className="text-gray-500" />
                    </button>
                </div>
            )}
          </div>

          {/* Job Description Block */}
          <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-4">
              <Upload className="text-orange-600" size={20} />
              <h3 className="font-semibold text-gray-800 dark:text-white">2. Paste Job Description</h3>
            </div>
            <textarea
              className="w-full h-48 p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 outline-none focus:ring-2 focus:ring-orange-500 text-sm resize-none text-gray-900 dark:text-white placeholder-gray-400"
              placeholder="Paste the job description you are applying for..."
              value={jobDesc}
              onChange={(e) => setJobDesc(e.target.value)}
            />
          </div>

          <button
            onClick={handleOptimize}
            disabled={loading || ((!resumeText && !resumeFile) || !jobDesc)}
            className="w-full bg-gray-900 dark:bg-orange-600 hover:bg-black dark:hover:bg-orange-700 text-white py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            {loading ? 'Analyzing...' : 'Generate Optimization Report'}
            {!loading && <ArrowRight size={18} />}
          </button>
        </div>

        {/* Output Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden min-h-[600px] relative">
          {!result && !loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 dark:text-gray-500 p-8 text-center">
              <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700/50 rounded-full flex items-center justify-center mb-4">
                <FileText size={40} className="text-gray-300 dark:text-gray-500" />
              </div>
              <p>Your optimization report will appear here.</p>
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-white dark:bg-gray-800 z-10">
              <div className="w-16 h-16 border-4 border-orange-200 dark:border-orange-900 border-t-orange-600 dark:border-t-orange-500 rounded-full animate-spin mb-4" />
              <p className="text-gray-600 dark:text-gray-300 font-medium animate-pulse">Scanning ATS keywords...</p>
            </div>
          )}

          {result && (
             <div className="h-full overflow-y-auto p-8 prose prose-orange dark:prose-invert max-w-none">
                <div className="flex items-center gap-2 mb-6 pb-6 border-b border-gray-100 dark:border-gray-700">
                    <CheckCircle className="text-green-500" />
                    <span className="font-bold text-gray-800 dark:text-white">Analysis Complete</span>
                </div>
                <ReactMarkdown>{result}</ReactMarkdown>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeOptimizer;