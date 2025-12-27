import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Video, VideoOff, Send, User, Play, Square, Pause, Circle, StopCircle, Loader2, Volume2, VolumeX } from 'lucide-react';
import { startInterviewSession, sendInterviewMessage, generateSpeech } from '../services/geminiService';
import { ChatMessage } from '../types';

const MockInterview: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Audio Player State
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioProgress, setAudioProgress] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  // Config state
  const [config, setConfig] = useState({ jobTitle: 'Software Engineer', level: 'Senior', company: 'Tech Corp' });
  const [showConfig, setShowConfig] = useState(true);

  // Media States
  const [cameraOn, setCameraOn] = useState(true);
  const [userMicOn, setUserMicOn] = useState(true); // User's actual microphone
  const [aiAudioEnabled, setAiAudioEnabled] = useState(true); // AI Voice Output
  const videoRef = useRef<HTMLVideoElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Web Speech API Refs
  const recognitionRef = useRef<any>(null);
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef(input); // Ref to track input for async operations

  // Update ref whenever input changes
  useEffect(() => {
    inputRef.current = input;
  }, [input]);

  // Load defaults from settings
  useEffect(() => {
    const savedPrefs = localStorage.getItem('fp_user_prefs');
    if (savedPrefs) {
        const data = JSON.parse(savedPrefs);
        setConfig(prev => ({
            ...prev,
            jobTitle: data.defaultRole || prev.jobTitle,
            company: data.defaultCompany || prev.company
        }));
    }
  }, []);

  useEffect(() => {
    if (isActive) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isActive, cameraOn, userMicOn]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Cleanup audio URL on unmount
  useEffect(() => {
    return () => {
        if (audioUrl) URL.revokeObjectURL(audioUrl);
    };
  }, []);

  // Auto-play effect
  useEffect(() => {
    if (audioUrl && audioPlayerRef.current) {
        audioPlayerRef.current.play()
            .then(() => setIsPlaying(true))
            .catch(e => console.error("Auto-play blocked or failed:", e));
    }
  }, [audioUrl]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
          video: cameraOn, 
          audio: userMicOn 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      // Fallback if video fails but we want audio, or vice versa
      if (cameraOn) setCameraOn(false);
    }
  };

  const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
  };

  const startRecording = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    if (!stream) return;

    recordedChunksRef.current = [];
    const mediaRecorder = new MediaRecorder(stream);
    
    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        recordedChunksRef.current.push(event.data);
      }
    };

    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      document.body.appendChild(a);
      a.style.display = 'none';
      a.href = url;
      a.download = `mock-interview-${new Date().toISOString()}.webm`;
      a.click();
      window.URL.revokeObjectURL(url);
    };

    mediaRecorder.start();
    mediaRecorderRef.current = mediaRecorder;
    setIsRecording(true);
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleStart = async () => {
    setShowConfig(false);
    setIsActive(true);
    setLoading(true);
    
    // This is now instant (no network call)
    const intro = await startInterviewSession(config.jobTitle, config.level, config.company);
    
    const msg: ChatMessage = {
        role: 'model',
        text: intro,
        timestamp: new Date()
    };
    setMessages([msg]);
    setLoading(false);
    
    // Trigger audio generation
    speak(intro);
  };

  const handleSendMessage = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim()) return;
    
    // Ensure listening is off
    if (isListening && recognitionRef.current) {
        recognitionRef.current.abort();
        setIsListening(false);
    }

    const userMsg: ChatMessage = { role: 'user', text: textToSend, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const response = await sendInterviewMessage(textToSend);
    setLoading(false);

    const aiMsg: ChatMessage = { role: 'model', text: response, timestamp: new Date() };
    setMessages(prev => [...prev, aiMsg]);
    speak(response);
  };

  // Helper to convert raw PCM base64 to WAV Blob URL
  const createWavUrl = (base64: string) => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const wavHeader = new ArrayBuffer(44);
    const view = new DataView(wavHeader);

    const writeString = (view: DataView, offset: number, string: string) => {
      for (let i = 0; i < string.length; i++) {
        view.setUint8(offset + i, string.charCodeAt(i));
      }
    };

    writeString(view, 0, 'RIFF');
    view.setUint32(4, 36 + len, true);
    writeString(view, 8, 'WAVE');
    writeString(view, 12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true); // PCM
    view.setUint16(22, 1, true); // Mono
    view.setUint32(24, 24000, true); // Sample Rate
    view.setUint32(28, 24000 * 2, true); // Byte Rate
    view.setUint16(32, 2, true); // Block Align
    view.setUint16(34, 16, true); // 16-bit
    writeString(view, 36, 'data');
    view.setUint32(40, len, true);

    const blob = new Blob([view, bytes], { type: 'audio/wav' });
    return URL.createObjectURL(blob);
  };

  const speak = async (text: string) => {
    if (!aiAudioEnabled) return; 
    
    // Clear previous audio immediately to reset player state
    if (audioUrl) {
        URL.revokeObjectURL(audioUrl);
        setAudioUrl(null);
    }
    
    setIsAudioLoading(true);
    try {
        const base64Audio = await generateSpeech(text);
        if (base64Audio) {
            const url = createWavUrl(base64Audio);
            setAudioUrl(url);
            return;
        }
    } catch (e) {
        console.warn("Gemini TTS failed, falling back to browser TTS", e);
    } finally {
        setIsAudioLoading(false);
    }

    // Fallback to Browser Speech Synthesis (No visuals for this)
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(v => v.name.includes('Google US English') || v.name.includes('Samantha'));
    if (preferredVoice) utterance.voice = preferredVoice;
    window.speechSynthesis.speak(utterance);
  };

  // Audio Control Handlers
  const togglePlay = () => {
    if (!audioPlayerRef.current) return;
    if (isPlaying) {
        audioPlayerRef.current.pause();
    } else {
        audioPlayerRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  const onTimeUpdate = () => {
    if (audioPlayerRef.current) {
        setAudioProgress(audioPlayerRef.current.currentTime);
    }
  };

  const onLoadedMetadata = () => {
    if (audioPlayerRef.current) {
        setAudioDuration(audioPlayerRef.current.duration);
    }
  };

  const onEnded = () => {
    setIsPlaying(false);
    setAudioProgress(0);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioPlayerRef.current) {
        audioPlayerRef.current.currentTime = time;
        setAudioProgress(time);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Speech to Text
  const toggleListening = async () => {
    if (isListening) {
      // Manual Stop & Send
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        setIsListening(false);
        // Wait briefly for final transcript, then auto-send
        setTimeout(() => {
            if (inputRef.current.trim()) {
                handleSendMessage(inputRef.current);
            }
        }, 800);
      }
    } else {
      if (!('webkitSpeechRecognition' in window)) {
        alert("Speech recognition not supported in this browser. Please use Chrome.");
        return;
      }

      try {
        await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err) {
        console.error("Microphone access denied:", err);
        alert("Microphone access is required.");
        return;
      }

      const SpeechRecognition = (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true; // Enabled continuous listening
      recognitionRef.current.interimResults = true;

      recognitionRef.current.onresult = (event: any) => {
        const transcript = Array.from(event.results)
          .map((result: any) => result[0].transcript)
          .join('');
        setInput(transcript);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current.onerror = (event: any) => {
         if (event.error === 'no-speech') return;
         console.error("Speech recognition error", event.error);
         setIsListening(false);
      };

      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (e) {
        console.error("Failed to start recognition:", e);
      }
    }
  };

  if (showConfig) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif text-gray-900 dark:text-white mb-2">Setup Mock Interview</h2>
            <p className="text-gray-500 dark:text-gray-400">Configure your session to get the most relevant questions.</p>
          </div>
          
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Role</label>
              <input 
                type="text" 
                value={config.jobTitle}
                onChange={(e) => setConfig({...config, jobTitle: e.target.value})}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Experience Level</label>
              <select 
                value={config.level}
                onChange={(e) => setConfig({...config, level: e.target.value})}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option>Intern</option>
                <option>Junior</option>
                <option>Mid-Level</option>
                <option>Senior</option>
                <option>Staff/Principal</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Company (Optional)</label>
              <input 
                type="text" 
                value={config.company}
                onChange={(e) => setConfig({...config, company: e.target.value})}
                className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="e.g. Google, Meta, Startup..."
              />
            </div>

            <button 
              onClick={handleStart}
              className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <Play size={20} />
              Start Session
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 p-4 lg:h-[calc(100vh-2rem)] min-h-[calc(100dvh-5rem)]">
      
      {/* Video / Visual Column */}
      <div className="flex flex-col gap-4 lg:w-2/3 lg:h-full">
        {/* Aspect video on mobile ensures it doesn't collapse or stretch too much */}
        <div className="relative w-full aspect-video lg:aspect-auto lg:flex-1 bg-black rounded-2xl overflow-hidden shadow-2xl flex items-center justify-center group shrink-0">
          {cameraOn ? (
            <video ref={videoRef} autoPlay muted playsInline className="w-full h-full object-cover transform scale-x-[-1]" />
          ) : (
             <div className="flex flex-col items-center text-gray-500">
               <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mb-4">
                 <User size={40} className="text-gray-400" />
               </div>
               <p>Camera Off</p>
             </div>
          )}
          
          <div className="absolute top-4 left-4 flex gap-2">
            <div className="bg-red-500/90 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse flex items-center gap-2">
                <div className="w-2 h-2 bg-white rounded-full" />
                LIVE
            </div>
            {isRecording && (
                <div className="bg-white/90 text-red-600 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-2 animate-pulse">
                    <div className="w-2 h-2 bg-red-600 rounded-full" />
                    REC
                </div>
            )}
          </div>

          {/* Controls Overlay */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-3 bg-gray-900/80 backdrop-blur-md rounded-full transition-opacity opacity-0 group-hover:opacity-100 z-10">
            <button onClick={() => setAiAudioEnabled(!aiAudioEnabled)} className={`p-3 rounded-full ${aiAudioEnabled ? 'bg-gray-700 text-white' : 'bg-red-500 text-white'}`} title="Toggle AI Voice">
              {aiAudioEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
            </button>
            <button onClick={() => setUserMicOn(!userMicOn)} className={`p-3 rounded-full ${userMicOn ? 'bg-gray-700 text-white' : 'bg-red-500 text-white'}`} title="Toggle Your Mic">
              {userMicOn ? <Mic size={20} /> : <MicOff size={20} />}
            </button>
            <button onClick={() => setCameraOn(!cameraOn)} className={`p-3 rounded-full ${cameraOn ? 'bg-gray-700 text-white' : 'bg-red-500 text-white'}`} title="Toggle Camera">
              {cameraOn ? <Video size={20} /> : <VideoOff size={20} />}
            </button>
            
            {/* Recording Button */}
            <button 
                onClick={isRecording ? stopRecording : startRecording} 
                className={`p-3 rounded-full ${isRecording ? 'bg-white text-red-600' : 'bg-gray-700 text-white hover:bg-red-600 hover:text-white transition-colors'}`}
                title={isRecording ? "Stop Recording" : "Record Meeting"}
            >
                {isRecording ? <StopCircle size={20} /> : <Circle size={20} />}
            </button>

            <button onClick={() => setIsActive(false)} className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full font-semibold text-sm">
              End Call
            </button>
          </div>
        </div>
        
        {/* Real-time transcription area */}
        <div className="h-24 lg:h-32 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-200 dark:border-gray-700 overflow-y-auto shrink-0">
            <p className="text-xs text-gray-400 dark:text-gray-500 uppercase font-bold mb-2">Live Transcript</p>
            <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
              {isListening ? (
                <span className="text-gray-500 dark:text-gray-400 italic">{input || 'Listening...'}</span>
              ) : (
                 messages.length > 0 ? messages[messages.length-1].text : "Waiting for conversation to start..."
              )}
            </p>
        </div>
      </div>

      {/* Chat / Interaction Column */}
      <div className="flex flex-col bg-white dark:bg-gray-800 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden lg:w-1/3 h-[500px] lg:h-auto">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between">
            <h3 className="font-semibold text-gray-800 dark:text-white">Interview Assistant</h3>
            <div className="flex gap-2 items-center">
                {isAudioLoading && <Loader2 size={12} className="text-orange-600 animate-spin" />}
                <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                <span className="text-xs text-gray-500 dark:text-gray-400">AI Active</span>
            </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50 dark:bg-gray-900/50">
           {messages.map((m, i) => (
             <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
               <div className={`max-w-[85%] p-3 rounded-2xl text-sm ${
                 m.role === 'user' 
                 ? 'bg-orange-600 text-white rounded-br-none' 
                 : 'bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-800 dark:text-gray-100 rounded-bl-none shadow-sm'
               }`}>
                 {m.text}
               </div>
             </div>
           ))}
           {loading && (
             <div className="flex justify-start">
               <div className="bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 p-3 rounded-2xl rounded-bl-none shadow-sm flex items-center gap-2">
                 <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '0ms'}} />
                 <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}} />
                 <div className="w-2 h-2 bg-gray-400 dark:bg-gray-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}} />
               </div>
             </div>
           )}
           <div ref={messagesEndRef} />
        </div>

        {/* Audio Playback Controls */}
        {audioUrl && (
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-100 dark:border-gray-700 flex items-center gap-3">
                <button 
                onClick={togglePlay}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-orange-600 text-white hover:bg-orange-700 transition-colors shrink-0"
                >
                {isPlaying ? <Pause size={14} fill="currentColor" /> : <Play size={14} fill="currentColor" />}
                </button>
                
                <div className="flex-1 flex flex-col justify-center">
                    <input 
                        type="range" 
                        min="0" 
                        max={audioDuration || 100} 
                        value={audioProgress} 
                        onChange={handleSeek}
                        className="w-full h-1 bg-gray-200 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:bg-orange-600 [&::-webkit-slider-thumb]:rounded-full"
                    />
                    <div className="flex justify-between text-[10px] text-gray-500 dark:text-gray-400 mt-1 font-medium font-mono">
                        <span>{formatTime(audioProgress)}</span>
                        <span>{formatTime(audioDuration)}</span>
                    </div>
                </div>

                <audio 
                    key={audioUrl}
                    ref={audioPlayerRef} 
                    src={audioUrl} 
                    onTimeUpdate={onTimeUpdate} 
                    onLoadedMetadata={onLoadedMetadata}
                    onEnded={onEnded}
                    className="hidden" 
                />
            </div>
        )}

        <div className="p-4 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700">
           {/* Encouragement Badge - Only show when idle and user hasn't typed yet, and it's user's turn */}
           {!isListening && !input.trim() && messages.length > 0 && messages[messages.length-1].role === 'model' && (
              <div className="flex justify-center mb-3">
                 <button 
                   onClick={toggleListening}
                   className="flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-orange-100 to-orange-50 dark:from-orange-900/30 dark:to-orange-900/10 text-orange-700 dark:text-orange-300 rounded-full text-xs font-semibold border border-orange-200 dark:border-orange-800/50 hover:border-orange-300 transition-all shadow-sm group"
                 >
                    <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse group-hover:scale-125 transition-transform" />
                    Tap to speak your answer
                 </button>
              </div>
           )}

           <div className="flex items-center gap-3">
              <div className="relative flex-1">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Type your answer..."
                    className="w-full pl-4 pr-12 py-3.5 bg-gray-100 dark:bg-gray-700 border-transparent focus:bg-white dark:focus:bg-gray-600 focus:border-orange-500 dark:focus:border-orange-500 border rounded-2xl outline-none transition-all text-gray-900 dark:text-white shadow-inner"
                  />
                  <button 
                        onClick={() => handleSendMessage()}
                        disabled={!input.trim() || loading}
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-white dark:bg-gray-600 text-orange-600 dark:text-orange-400 rounded-xl hover:bg-orange-600 hover:text-white dark:hover:text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                  >
                        <Send size={18} />
                  </button>
              </div>
              
              <button 
                 onClick={toggleListening}
                 className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 ${
                   isListening 
                     ? 'bg-red-500 text-white ring-4 ring-red-100 dark:ring-red-900/30' 
                     : 'bg-gradient-to-br from-orange-500 to-amber-600 text-white hover:shadow-orange-200 dark:hover:shadow-none'
                 }`}
                 title={isListening ? "Stop & Send Answer" : "Speak Answer"}
              >
                 {isListening ? (
                    <div className="flex flex-col items-center">
                        <Square size={16} fill="currentColor" />
                    </div>
                 ) : (
                    <Mic size={22} strokeWidth={2.5} />
                 )}
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default MockInterview;