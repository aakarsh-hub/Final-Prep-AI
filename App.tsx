import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import MockInterview from './components/MockInterview';
import ResumeOptimizer from './components/ResumeOptimizer';
import Copilot from './components/Copilot';
import InterviewQuestions from './components/InterviewQuestions';
import SalaryCalculator from './components/SalaryCalculator';
import LinkedInOptimizer from './components/LinkedInOptimizer';
import Settings from './components/Settings';
import Auth from './components/Auth';
import { checkSession } from './services/authService';
import { AppView, UserProfile } from './types';
import { Menu } from 'lucide-react';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState<UserProfile>({
    name: '',
    email: '',
    plan: 'Free Plan'
  });

  // Load user profile, auth state and preferences on mount
  useEffect(() => {
    // Auth Check
    const hasSession = checkSession();
    setIsAuthenticated(hasSession);

    // Profile
    const savedProfile = localStorage.getItem('fp_user_profile');
    if (savedProfile) {
      const data = JSON.parse(savedProfile);
      setUser(prev => ({ ...prev, name: data.name, email: data.email, plan: data.plan || 'Free Plan' }));
    }

    // Preferences (Dark Mode)
    const savedPrefs = localStorage.getItem('fp_user_prefs');
    if (savedPrefs) {
        const prefs = JSON.parse(savedPrefs);
        if (prefs.darkMode) {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        document.documentElement.classList.add('dark');
    }
  }, []);

  const handleLogin = (userProfile: UserProfile) => {
    setUser(userProfile);
    setIsAuthenticated(true);
    setCurrentView(AppView.DASHBOARD);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setSidebarOpen(false);
  };

  const handleUpdateProfile = (newName: string) => {
    setUser(prev => ({ ...prev, name: newName }));
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard onChangeView={setCurrentView} />;
      case AppView.MOCK_INTERVIEW:
        return <MockInterview />;
      case AppView.RESUME_AI:
        return <ResumeOptimizer />;
      case AppView.COPILOT:
        return <Copilot />;
      case AppView.QUESTIONS_BANK:
        return <InterviewQuestions />;
      case AppView.SALARY_CALCULATOR:
        return <SalaryCalculator />;
      case AppView.LINKEDIN_OPTIMIZER:
        return <LinkedInOptimizer />;
      case AppView.SETTINGS:
        return <Settings onUpdateProfile={handleUpdateProfile} />;
      default:
        return <Dashboard onChangeView={setCurrentView} />;
    }
  };

  if (!isAuthenticated) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300 flex">
      <Sidebar 
        currentView={currentView} 
        onChangeView={setCurrentView} 
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        user={user}
        onLogout={handleLogout}
      />
      
      <div className="flex-1 lg:ml-64 flex flex-col min-w-0">
        {/* Mobile Header */}
        <div className="lg:hidden bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 p-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <div className="bg-orange-600 text-white font-bold p-1 rounded text-sm">FP</div>
            <span className="font-bold text-gray-900 dark:text-white">FinalPrep AI</span>
          </div>
          <button onClick={() => setSidebarOpen(true)} className="text-gray-600 dark:text-gray-300 p-2">
            <Menu size={24} />
          </button>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-x-hidden">
          {renderView()}
        </main>
      </div>
    </div>
  );
};

export default App;