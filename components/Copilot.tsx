import React, { useState, useEffect, useRef } from 'react';
import { getCopilotHint } from '../services/geminiService';
import { Zap, Mic, Pause, Play, AlertTriangle, Info, Settings, FileText, Briefcase, X } from 'lucide-react';

const Copilot: React.FC = () => {
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState<string[]>([]);
    const [interimTranscript, setInterimTranscript] = useState('');
    const [hints, setHints] = useState<string>("Waiting for conversation...");
    
    // Context State
    const [resume, setResume] = useState('');
    const [jobDesc, setJobDesc] = useState('');
    const [showSettings, setShowSettings] = useState(false);

    const recognitionRef = useRef<any>(null);
    const transcriptEndRef = useRef<HTMLDivElement>(null);
    const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // Load context from local storage
    useEffect(() => {
        const savedResume = localStorage.getItem('fp_copilot_resume');
        const savedJD = localStorage.getItem('fp_copilot_jd');
        if (savedResume) setResume(savedResume);
        if (savedJD) setJobDesc(savedJD);

        // Open settings automatically if context is missing
        if (!savedResume || !savedJD) {
            setShowSettings(true);
        }
    }, []);

    const saveContext = () => {
        localStorage.setItem('fp_copilot_resume', resume);
        localStorage.setItem('fp_copilot_jd', jobDesc);
        setShowSettings(false);
    };

    useEffect(() => {
        if (transcriptEndRef.current) {
            transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [transcript, interimTranscript]);

    // Debounced Hint Generation
    useEffect(() => {
        if (transcript.length === 0) return;

        // Clear existing timer to reset debounce
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }

        // Set new timer - wait for 1.5 seconds of "silence" or stability
        debounceTimerRef.current = setTimeout(async () => {
            // Use the last few segments as immediate context to capture full questions
            const recentSegments = transcript.slice(-3).join(' ');
            const fullHistory = transcript.join(' ');
            
            const hint = await getCopilotHint(fullHistory, recentSegments, resume, jobDesc);
            setHints(hint);
        }, 1500);

        return () => {
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
        };
    }, [transcript, resume, jobDesc]);

    const toggleListening = async () => {
        if (isListening) {
            recognitionRef.current?.stop();
            setIsListening(false);
            setInterimTranscript('');
            if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
        } else {
            if (!('webkitSpeechRecognition' in window)) {
                alert("Browser not supported. Please use Chrome.");
                return;
            }

            // Explicitly request microphone permission first
            try {
                await navigator.mediaDevices.getUserMedia({ audio: true });
            } catch (err) {
                console.error("Microphone access denied:", err);
                alert("Please allow microphone access to use the Copilot.");
                return;
            }

            const SpeechRecognition = (window as any).webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;

            recognitionRef.current.onresult = (event: any) => {
                let interim = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        const newSegment = event.results[i][0].transcript.trim();
                        if (newSegment) {
                            setTranscript(prev => [...prev, newSegment]);
                        }
                    } else {
                        interim += event.results[i][0].transcript;
                    }
                }
                setInterimTranscript(interim);
            };

            recognitionRef.current.onerror = (event: any) => {
                if (event.error === 'no-speech') {
                    // Ignore no-speech error, it just means silence/timeout
                    return;
                }
                console.error("Speech recognition error", event.error);
                if (event.error === 'not-allowed') {
                    alert("Microphone access denied.");
                } else if (event.error === 'audio-capture') {
                    alert("Audio capture failed. Please check your microphone settings.");
                }
                // For other errors, we might want to stop listening state
                setIsListening(false);
                setInterimTranscript('');
            };

            recognitionRef.current.onend = () => {
                // Ensure UI state matches recognition state
                setIsListening(false);
                setInterimTranscript('');
            };

            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (e) {
                console.error("Failed to start recognition:", e);
                setIsListening(false);
            }
        }
    };

    return (
        <div className="max-w-6xl mx-auto p-4 md:p-6 flex flex-col gap-6 lg:h-[calc(100vh-2rem)] min-h-[calc(100dvh-5rem)] relative">
            
            {/* Context Setup Modal */}
            {showSettings && (
                <div className="absolute inset-0 z-50 bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm rounded-3xl flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-gray-800 w-full max-w-2xl rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col max-h-[90%] overflow-hidden animate-fade-in">
                        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Settings className="text-orange-600" /> 
                                Configure Interview Context
                            </h3>
                            <button onClick={() => setShowSettings(false)} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                                <X size={24} />
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto space-y-6">
                            <p className="text-sm text-gray-500 dark:text-gray-400 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                                <strong>Tip:</strong> Paste your Resume and the Job Description below. The AI will use this to generate answers that specifically highlight <em>your</em> experience for <em>this</em> role.
                            </p>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                    <FileText size={16} /> Your Resume
                                </label>
                                <textarea 
                                    value={resume}
                                    onChange={(e) => setResume(e.target.value)}
                                    placeholder="Paste your resume text here..."
                                    className="w-full h-32 p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none resize-none text-gray-900 dark:text-white placeholder-gray-400"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                                    <Briefcase size={16} /> Job Description
                                </label>
                                <textarea 
                                    value={jobDesc}
                                    onChange={(e) => setJobDesc(e.target.value)}
                                    placeholder="Paste the job description here..."
                                    className="w-full h-32 p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 outline-none resize-none text-gray-900 dark:text-white placeholder-gray-400"
                                />
                            </div>
                        </div>
                        <div className="p-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-end">
                             <button 
                                onClick={saveContext}
                                className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg"
                            >
                                Save Context
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="bg-blue-600 text-white p-6 rounded-2xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                        <Zap className="text-yellow-300" fill="currentColor" /> 
                        Interview Copilot™
                    </h2>
                    <p className="text-blue-100 opacity-90 text-sm mt-1">Real-time speech analysis and answer suggestions.</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                    <button 
                        onClick={() => setShowSettings(true)}
                        className="p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-colors"
                        title="Edit Resume & JD Context"
                    >
                        <Settings size={20} />
                    </button>
                    <button 
                        onClick={toggleListening}
                        className={`
                            flex-1 sm:flex-none px-6 py-3 rounded-full font-bold flex items-center justify-center gap-2 transition-all
                            ${isListening ? 'bg-white text-red-600' : 'bg-black/20 hover:bg-black/30 text-white'}
                        `}
                    >
                        {isListening ? <><Pause size={18} /> Stop Assistant</> : <><Play size={18} /> Activate</>}
                    </button>
                </div>
            </div>

            {/* Instructions Panel */}
            <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 shrink-0">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm flex items-center gap-2">
                    <Info size={16} className="text-blue-500" /> 
                    How to use Copilot for Zoom/Teams/Meet
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-gray-600 dark:text-gray-400">
                    <div className="space-y-2">
                         <div className="flex gap-2 items-start">
                            <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 rounded-full">1</span>
                            <p><strong>Setup Context:</strong> Click the gear icon to add your Resume and the Job Description. This allows the AI to tailor answers to YOU.</p>
                        </div>
                        <div className="flex gap-2 items-start">
                            <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 rounded-full">2</span>
                            <p><strong>Audio Setup:</strong> Ensure your microphone can hear the interviewer's voice. Use speakers (not headphones) or a virtual audio cable.</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="flex gap-2 items-start">
                             <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 rounded-full">3</span>
                            <p><strong>Activate:</strong> Click 'Activate' when the interview starts.</p>
                        </div>
                        <div className="flex gap-2 items-start">
                             <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/30 rounded-full">4</span>
                            <p><strong>Real-time Hints:</strong> The AI will detect questions and display bulleted points connecting your experience to the job requirements.</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
                {/* Transcript */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden h-[300px] md:h-auto">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50 font-semibold text-gray-700 dark:text-gray-200 shrink-0">
                        Live Transcript
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                        {transcript.length === 0 && !interimTranscript && <p className="text-gray-400 dark:text-gray-500 italic">Start speaking or listening to see transcript...</p>}
                        {transcript.map((t, i) => (
                            <p key={i} className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed border-b border-dashed border-gray-100 dark:border-gray-700 pb-1">{t}</p>
                        ))}
                        {interimTranscript && (
                             <p className="text-gray-500 dark:text-gray-400 italic text-sm leading-relaxed animate-pulse">{interimTranscript}</p>
                        )}
                        <div ref={transcriptEndRef} />
                    </div>
                </div>

                {/* AI HUD */}
                <div className="bg-gray-900 rounded-2xl shadow-2xl flex flex-col overflow-hidden relative h-[300px] md:h-auto">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-orange-500 animate-pulse" />
                    <div className="p-4 border-b border-gray-800 flex items-center justify-between shrink-0">
                        <span className="text-gray-300 font-mono text-sm">AI_SUGGESTION_ENGINE</span>
                        <div className="flex gap-1">
                            <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                            <div className="w-2 h-2 rounded-full bg-yellow-500 animate-pulse delay-75" />
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse delay-150" />
                        </div>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-center overflow-y-auto">
                        <h3 className="text-gray-400 text-xs uppercase tracking-widest mb-4">Recommended Strategy</h3>
                        <div className="text-white text-lg md:text-xl font-medium leading-relaxed whitespace-pre-line">
                            {hints}
                        </div>
                    </div>
                    <div className="p-4 bg-gray-800/50 text-xs text-gray-500 flex items-center gap-2 shrink-0">
                        <AlertTriangle size={14} />
                        Suggestions update automatically when speech pauses.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Copilot;