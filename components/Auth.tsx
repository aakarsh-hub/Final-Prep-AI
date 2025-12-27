import React, { useState, useEffect, useRef } from 'react';
import { loginUser, registerUser, handleGoogleAuth } from '../services/authService';
import { UserProfile } from '../types';
import { ArrowRight, Lock, Mail, User, AlertCircle, ArrowLeft } from 'lucide-react';

interface AuthProps {
  onLogin: (user: UserProfile) => void;
}

type AuthView = 'landing' | 'signup-email' | 'signin';

/**
 * ------------------------------------------------------------------------------
 * 🚨 CONFIGURATION REQUIRED 🚨
 * 
 * To enable Real Google Auth:
 * 1. Go to Google Cloud Console (https://console.cloud.google.com/apis/credentials)
 * 2. Create an OAuth 2.0 Client ID (Web Application).
 * 3. Add your domain (e.g., http://localhost:3000) to "Authorized JavaScript origins".
 * 4. Copy the Client ID and paste it below.
 * ------------------------------------------------------------------------------
 */
const GOOGLE_CLIENT_ID = "194228069198-2pghsdcahebl10disjdrg8tqlt12aho4.apps.googleusercontent.com"; 

const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [view, setView] = useState<AuthView>('landing');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const googleButtonRef = useRef<HTMLDivElement>(null);
  
  // Check if the developer has configured the ID
  const isGoogleConfigured = !GOOGLE_CLIENT_ID.includes("YOUR_GOOGLE_CLIENT_ID");

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Initialize Real Google Auth
  useEffect(() => {
    if (!isGoogleConfigured) return; // Don't init if ID is missing (prevents 401 popup errors)

    const script = document.querySelector('script[src="https://accounts.google.com/gsi/client"]');
    
    const initializeGoogle = () => {
        if (window.google && googleButtonRef.current) {
            try {
                window.google.accounts.id.initialize({
                    client_id: GOOGLE_CLIENT_ID,
                    callback: handleGoogleCallback,
                    auto_select: false,
                    cancel_on_tap_outside: true,
                });
                
                window.google.accounts.id.renderButton(
                    googleButtonRef.current,
                    { 
                        type: "standard",
                        theme: "outline", 
                        size: "large", 
                        text: "continue_with",
                        shape: "rectangular",
                        logo_alignment: "left",
                        width: "100%" 
                    } 
                );
            } catch (e) {
                console.error("Google Auth Init Failed:", e);
            }
        }
    };

    if (script) {
        script.addEventListener('load', initializeGoogle);
        if (window.google) initializeGoogle();
    }

    return () => {
        script?.removeEventListener('load', initializeGoogle);
    };
  }, [view, isGoogleConfigured]);

  const handleGoogleCallback = async (response: any) => {
    try {
        setLoading(true);
        // Decode JWT to get user info
        const token = response.credential;
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));
        
        const payload = JSON.parse(jsonPayload);
        
        // Register or Login the user via Service
        const user = await handleGoogleAuth({
            name: payload.name,
            email: payload.email,
            sub: payload.sub
        });

        onLogin(user);
    } catch (err: any) {
        console.error(err);
        setError("Google authentication failed. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let user: UserProfile;
      if (view === 'signin') {
        user = await loginUser(email, password);
      } else {
        if (!name.trim()) throw new Error("Name is required");
        user = await registerUser(name, email, password);
      }
      onLogin(user);
    } catch (err: any) {
      setError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  // --- Views (Render Functions to prevent re-mounting issues) ---

  const renderLandingView = () => (
    <div className="space-y-6 animate-fade-in">
        {/* Google Button Container */}
        <div className="w-full flex justify-center min-h-[44px]">
            {isGoogleConfigured ? (
                <div ref={googleButtonRef} className="w-full flex justify-center"></div>
            ) : (
                <div className="w-full bg-orange-50 border border-orange-200 rounded-lg p-3 text-center">
                    <p className="text-xs font-bold text-orange-800 uppercase tracking-wide mb-1">Setup Required</p>
                    <p className="text-xs text-orange-700">
                        To enable Google Sign In, open <code>components/Auth.tsx</code> and paste your <strong>Google Client ID</strong>.
                    </p>
                </div>
            )}
        </div>

        <div className="relative flex items-center py-2">
            <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
            <span className="flex-shrink-0 mx-4 text-gray-400 text-xs uppercase font-medium">Or continue with email</span>
            <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
        </div>

        <button 
            onClick={() => { setError(''); setView('signup-email'); }}
            className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
        >
            Sign up with Email
            <ArrowRight size={18} />
        </button>

        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
            Already have an account? 
            <button 
                onClick={() => { setError(''); setView('signin'); }}
                className="ml-1 font-bold text-orange-600 hover:underline"
            >
                Sign in
            </button>
        </p>
    </div>
  );

  const renderFormView = (isSignup: boolean) => (
    <form onSubmit={handleSubmit} className="space-y-5 animate-fade-in">
        {/* Back Button */}
        <button 
            type="button"
            onClick={() => { setError(''); setView('landing'); }}
            className="flex items-center text-sm text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 mb-2 transition-colors"
        >
            <ArrowLeft size={16} className="mr-1" /> Back
        </button>

        {isSignup && (
            <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1">Full Name</label>
                <div className="relative group">
                    <User className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-orange-600 transition-colors" size={18} />
                    <input 
                        type="text" 
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all text-gray-900 dark:text-white placeholder-gray-400"
                        placeholder="John Doe"
                    />
                </div>
            </div>
        )}

        <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1">Email Address</label>
            <div className="relative group">
                <Mail className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-orange-600 transition-colors" size={18} />
                <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="you@example.com"
                />
            </div>
        </div>

        <div className="space-y-1.5">
            <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 ml-1">Password</label>
            <div className="relative group">
                <Lock className="absolute left-3 top-3.5 text-gray-400 group-focus-within:text-orange-600 transition-colors" size={18} />
                <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none transition-all text-gray-900 dark:text-white placeholder-gray-400"
                    placeholder="••••••••"
                />
            </div>
        </div>

        <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gray-900 dark:bg-orange-600 hover:bg-black dark:hover:bg-orange-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-2"
        >
            {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
                <>
                    {isSignup ? 'Create Account' : 'Sign In'}
                    <ArrowRight size={18} />
                </>
            )}
        </button>

        {!isSignup && (
             <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
                Don't have an account? 
                <button 
                    type="button"
                    onClick={() => { setError(''); setView('landing'); }}
                    className="ml-1 font-bold text-orange-600 hover:underline"
                >
                    Sign up
                </button>
            </p>
        )}
    </form>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-200 dark:bg-orange-900/20 rounded-full blur-3xl opacity-50" />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-200 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50" />
      </div>

      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden relative z-10">
        
        {/* Header */}
        <div className="px-8 pt-10 pb-6 text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-orange-600 text-white font-bold text-xl mb-6 shadow-lg shadow-orange-600/30">
                FP
            </div>
            <h1 className="text-3xl font-serif font-bold text-gray-900 dark:text-white mb-2">
                {view === 'signin' ? 'Welcome Back' : 'Get Started'}
            </h1>
            <p className="text-gray-500 dark:text-gray-400">
                {view === 'signin' 
                    ? 'Enter your credentials to access your workspace.' 
                    : 'Join thousands of candidates aceing their interviews.'}
            </p>
        </div>

        <div className="px-8 pb-8">
            {/* Error Message */}
            {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm p-3 rounded-lg flex items-center gap-2 animate-fade-in mb-6">
                    <AlertCircle size={16} className="shrink-0" />
                    {error}
                </div>
            )}

            {view === 'landing' && renderLandingView()}
            {view === 'signup-email' && renderFormView(true)}
            {view === 'signin' && renderFormView(false)}
        </div>
      </div>
    </div>
  );
};

declare global {
    interface Window {
        google: any;
    }
}

export default Auth;