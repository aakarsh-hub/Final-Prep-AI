import React from 'react';
import { AppView, UserProfile } from '../types';
import { 
  LayoutDashboard, 
  Mic, 
  FileText, 
  Bot, 
  LogOut, 
  Settings,
  Menu,
  X,
  BookOpen,
  Calculator,
  Linkedin
} from 'lucide-react';
import { logoutUser } from '../services/authService';

interface SidebarProps {
  currentView: AppView;
  onChangeView: (view: AppView) => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  user: UserProfile;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, isOpen, setIsOpen, user, onLogout }) => {
  const menuItems = [
    { id: AppView.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
    { id: AppView.COPILOT, label: 'Interview Copilot™', icon: Bot },
    { id: AppView.MOCK_INTERVIEW, label: 'Mock Interview', icon: Mic },
    { id: AppView.RESUME_AI, label: 'Resume AI', icon: FileText },
    { id: AppView.QUESTIONS_BANK, label: 'Question Bank', icon: BookOpen },
    { id: AppView.SALARY_CALCULATOR, label: 'Salary Calculator', icon: Calculator },
    { id: AppView.LINKEDIN_OPTIMIZER, label: 'LinkedIn Optimizer', icon: Linkedin },
  ];

  const handleNav = (view: AppView) => {
    onChangeView(view);
    setIsOpen(false); // Close on mobile after selection
  };

  const handleLogout = () => {
    logoutUser();
    onLogout();
  };

  // Get initials from name
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <div className={`
        fixed top-0 left-0 h-full bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 z-50 transition-transform duration-300 ease-in-out w-64
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => handleNav(AppView.DASHBOARD)}>
            <div className="bg-orange-600 text-white font-bold p-1 rounded">FP</div>
            <span className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">FinalPrep <span className="text-orange-600 bg-orange-100 dark:bg-orange-900/30 px-1 rounded text-sm align-top">AI</span></span>
          </div>
          <button onClick={() => setIsOpen(false)} className="lg:hidden text-gray-500 dark:text-gray-400">
            <X size={24} />
          </button>
        </div>

        <div className="px-4 py-2">
          <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2 px-2">Tools</p>
          <div className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${currentView === item.id 
                    ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'}
                `}
              >
                <item.icon size={18} />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="px-4 py-6 mt-auto absolute bottom-0 w-full bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800">
           <div className="space-y-1">
             <button 
                onClick={() => handleNav(AppView.SETTINGS)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${currentView === AppView.SETTINGS
                    ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100'}
                `}
             >
                <Settings size={18} />
                Settings
             </button>
             <button 
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-100"
             >
                <LogOut size={18} />
                Sign Out
             </button>
           </div>
           
           <div className="mt-4 px-3 py-3 bg-gray-50 dark:bg-gray-800 rounded-lg flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-orange-200 dark:bg-orange-900 flex items-center justify-center text-orange-700 dark:text-orange-300 font-bold text-xs">
                {getInitials(user.name)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.plan}</p>
              </div>
           </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;