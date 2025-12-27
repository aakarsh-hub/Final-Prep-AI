import React, { useState, useEffect } from 'react';
import { Save, User, Bell, Briefcase, CheckCircle, Moon } from 'lucide-react';

interface SettingsProps {
  onUpdateProfile: (name: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ onUpdateProfile }) => {
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  // Form States
  const [name, setName] = useState('Jane Doe');
  const [email, setEmail] = useState('jane@example.com');
  const [defaultRole, setDefaultRole] = useState('Software Engineer');
  const [defaultCompany, setDefaultCompany] = useState('Tech Corp');
  const [notifications, setNotifications] = useState(true);
  const [soundEffects, setSoundEffects] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  // Load from LocalStorage on mount
  useEffect(() => {
    const savedProfile = localStorage.getItem('fp_user_profile');
    if (savedProfile) {
      const data = JSON.parse(savedProfile);
      setName(data.name || 'Jane Doe');
      setEmail(data.email || 'jane@example.com');
    }

    const savedPrefs = localStorage.getItem('fp_user_prefs');
    if (savedPrefs) {
      const data = JSON.parse(savedPrefs);
      setDefaultRole(data.defaultRole || 'Software Engineer');
      setDefaultCompany(data.defaultCompany || 'Tech Corp');
      setNotifications(data.notifications ?? true);
      setSoundEffects(data.soundEffects ?? true);
      setDarkMode(data.darkMode ?? false);
    } else {
        // Check system preference if no saved pref
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            setDarkMode(true);
        }
    }
  }, []);

  const toggleDarkMode = () => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    // Apply immediately for preview
    if (newVal) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
  };

  const handleSave = () => {
    setLoading(true);
    
    // Simulate network delay
    setTimeout(() => {
      // Save to LocalStorage
      const profileData = { name, email };
      localStorage.setItem('fp_user_profile', JSON.stringify(profileData));
      
      const prefsData = { defaultRole, defaultCompany, notifications, soundEffects, darkMode };
      localStorage.setItem('fp_user_prefs', JSON.stringify(prefsData));

      // Update Parent State
      onUpdateProfile(name);

      setLoading(false);
      setSuccessMsg('Settings saved successfully!');
      setTimeout(() => setSuccessMsg(''), 3000);
    }, 800);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h2 className="text-3xl font-serif text-gray-900 dark:text-white">Settings</h2>
        <p className="text-gray-500 dark:text-gray-400">Manage your profile and application preferences.</p>
      </div>

      <div className="grid grid-cols-1 gap-8">
        
        {/* Profile Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center gap-2">
            <User className="text-gray-500 dark:text-gray-400" size={20} />
            <h3 className="font-semibold text-gray-800 dark:text-white">Profile Information</h3>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none transition-all text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none transition-all text-gray-900 dark:text-white"
              />
            </div>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center gap-2">
            <Briefcase className="text-gray-500 dark:text-gray-400" size={20} />
            <h3 className="font-semibold text-gray-800 dark:text-white">Interview Preferences</h3>
          </div>
          <div className="p-6 space-y-6">
            <p className="text-sm text-gray-500 dark:text-gray-400">Set your default targets to pre-fill the Mock Interview and Question Bank tools.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Default Target Role</label>
                <input
                  type="text"
                  value={defaultRole}
                  onChange={(e) => setDefaultRole(e.target.value)}
                  className="w-full p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none transition-all text-gray-900 dark:text-white"
                  placeholder="e.g. Product Manager"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Default Target Company</label>
                <input
                  type="text"
                  value={defaultCompany}
                  onChange={(e) => setDefaultCompany(e.target.value)}
                  className="w-full p-3 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-orange-500 outline-none transition-all text-gray-900 dark:text-white"
                  placeholder="e.g. Google"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications & App Settings Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
           <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center gap-2">
            <Bell className="text-gray-500 dark:text-gray-400" size={20} />
            <h3 className="font-semibold text-gray-800 dark:text-white">Notifications & App Settings</h3>
          </div>
          <div className="p-6 space-y-4">
             <div className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                <div>
                   <p className="font-medium text-gray-900 dark:text-white">Dark Mode</p>
                   <p className="text-sm text-gray-500 dark:text-gray-400">Switch between light and dark themes.</p>
                </div>
                <button 
                  onClick={toggleDarkMode}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${darkMode ? 'bg-indigo-600' : 'bg-gray-200 dark:bg-gray-600'}`}
                >
                   <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
             </div>

             <div className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                <div>
                   <p className="font-medium text-gray-900 dark:text-white">Email Notifications</p>
                   <p className="text-sm text-gray-500 dark:text-gray-400">Receive weekly interview tips and progress reports.</p>
                </div>
                <button 
                  onClick={() => setNotifications(!notifications)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${notifications ? 'bg-orange-600' : 'bg-gray-200 dark:bg-gray-600'}`}
                >
                   <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${notifications ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
             </div>
             
             <div className="flex items-center justify-between p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors">
                <div>
                   <p className="font-medium text-gray-900 dark:text-white">Sound Effects</p>
                   <p className="text-sm text-gray-500 dark:text-gray-400">Play sounds during mock interviews and chat.</p>
                </div>
                <button 
                  onClick={() => setSoundEffects(!soundEffects)}
                  className={`w-12 h-6 rounded-full p-1 transition-colors duration-200 ease-in-out ${soundEffects ? 'bg-orange-600' : 'bg-gray-200 dark:bg-gray-600'}`}
                >
                   <div className={`w-4 h-4 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${soundEffects ? 'translate-x-6' : 'translate-x-0'}`} />
                </button>
             </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-4">
            {successMsg && (
                <div className="flex items-center gap-2 text-green-600 dark:text-green-400 font-medium animate-fade-in">
                    <CheckCircle size={18} />
                    {successMsg}
                </div>
            )}
            <button 
                onClick={handleSave}
                disabled={loading}
                className="bg-gray-900 dark:bg-orange-600 hover:bg-black dark:hover:bg-orange-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg flex items-center gap-2 disabled:opacity-50"
            >
                {loading ? 'Saving...' : 'Save Changes'}
                {!loading && <Save size={18} />}
            </button>
        </div>

      </div>
    </div>
  );
};

export default Settings;