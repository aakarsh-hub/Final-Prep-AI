import React, { useState, useEffect } from 'react';
import { AppView, FeatureCardProps } from '../types';
import { ArrowRight, Play, Upload, MessageSquare, Zap, BookOpen, Calculator, Linkedin } from 'lucide-react';

interface DashboardProps {
  onChangeView: (view: AppView) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ onChangeView }) => {
  const [activeInterviews, setActiveInterviews] = useState(3398);
  const [dailyInterviews, setDailyInterviews] = useState(44082);

  // Simulate live counter
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveInterviews(prev => prev + Math.floor(Math.random() * 3) - 1);
      setDailyInterviews(prev => prev + Math.floor(Math.random() * 2));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const cards: FeatureCardProps[] = [
    {
      title: "Interview Copilot™",
      description: "Your smart AI interview assistant that helps you answer questions confidently in real time.",
      colorClass: "bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-900 dark:text-blue-100",
      icon: <Zap className="text-blue-600 dark:text-blue-400" />,
      onClick: () => onChangeView(AppView.COPILOT),
    },
    {
      title: "Mock Interview",
      description: "Practice real interview questions and get instant feedback to improve fast.",
      colorClass: "bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 text-purple-900 dark:text-purple-100",
      icon: <MessageSquare className="text-purple-600 dark:text-purple-400" />,
      onClick: () => onChangeView(AppView.MOCK_INTERVIEW),
    },
    {
      title: "Resume AI",
      description: "Make a strong, ATS-friendly resume in one click. No writing required.",
      colorClass: "bg-orange-50 dark:bg-orange-900/20 hover:bg-orange-100 dark:hover:bg-orange-900/30 text-orange-900 dark:text-orange-100",
      icon: <Upload className="text-orange-600 dark:text-orange-400" />,
      onClick: () => onChangeView(AppView.RESUME_AI),
    },
    {
      title: "Question Bank",
      description: "Generate tailored interview questions for any role, topic, or difficulty level.",
      colorClass: "bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 text-green-900 dark:text-green-100",
      icon: <BookOpen className="text-green-600 dark:text-green-400" />,
      onClick: () => onChangeView(AppView.QUESTIONS_BANK),
    },
    {
      title: "Salary Calculator",
      description: "Estimate your market worth and get negotiation tips based on your profile.",
      colorClass: "bg-teal-50 dark:bg-teal-900/20 hover:bg-teal-100 dark:hover:bg-teal-900/30 text-teal-900 dark:text-teal-100",
      icon: <Calculator className="text-teal-600 dark:text-teal-400" />,
      onClick: () => onChangeView(AppView.SALARY_CALCULATOR),
    },
    {
      title: "LinkedIn Optimizer",
      description: "Revamp your profile to attract recruiters and land more job offers.",
      colorClass: "bg-sky-50 dark:bg-sky-900/20 hover:bg-sky-100 dark:hover:bg-sky-900/30 text-sky-900 dark:text-sky-100",
      icon: <Linkedin className="text-sky-600 dark:text-sky-400" />,
      onClick: () => onChangeView(AppView.LINKEDIN_OPTIMIZER),
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 lg:py-12">
      
      {/* Hero Stats */}
      <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6 md:gap-12 text-sm font-medium text-gray-500 dark:text-gray-400 mb-8 md:mb-12 animate-fade-in">
        <div className="flex items-center gap-2">
          <span className="text-orange-600 dark:text-orange-400 font-bold text-lg">{activeInterviews.toLocaleString()}</span>
          <span>Interviews Happening Now</span>
        </div>
        <div className="hidden sm:block w-px h-4 bg-gray-300 dark:bg-gray-700"></div>
        <div className="flex items-center gap-2">
          <span className="text-orange-600 dark:text-orange-400 font-bold text-lg">{dailyInterviews.toLocaleString()}</span>
          <span>Interviews Done Today</span>
        </div>
      </div>

      {/* Hero Text */}
      <div className="text-center mb-12 md:mb-16 space-y-6 px-2">
        <h1 className="text-3xl sm:text-4xl md:text-6xl text-gray-900 dark:text-white font-serif leading-tight">
          Get Interview Ready With <br className="hidden md:block"/>
          <span className="relative inline-block mt-2 md:mt-0">
            Final Prep AI
            <svg className="absolute w-full h-2 md:h-3 -bottom-1 left-0 text-orange-200 dark:text-orange-900 -z-10" viewBox="0 0 100 10" preserveAspectRatio="none">
               <path d="M0 5 Q 50 10 100 5" stroke="currentColor" strokeWidth="8" fill="none" />
            </svg>
          </span>
        </h1>
        <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto px-4">
          Build your resume, practice smarter, and get real-time support with our advanced AI Interview Assistant.
        </p>
        <button 
          onClick={() => onChangeView(AppView.MOCK_INTERVIEW)}
          className="bg-orange-600 hover:bg-orange-700 text-white text-lg font-semibold px-8 py-4 rounded-full transition-all shadow-lg hover:shadow-orange-200 dark:hover:shadow-orange-900 transform hover:-translate-y-1 flex items-center gap-2 mx-auto"
        >
          Start Interview Prep
          <ArrowRight size={20} />
        </button>
      </div>

      {/* Feature Carousel */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {cards.map((card, index) => (
          <div 
            key={index}
            onClick={card.onClick}
            className={`
              ${card.colorClass} 
              p-6 md:p-8 rounded-3xl cursor-pointer transition-all duration-300
              border border-transparent hover:border-black/5 dark:hover:border-white/10
              flex flex-col h-full min-h-[250px] md:min-h-[300px] relative overflow-hidden group
            `}
          >
            <div className="mb-6 bg-white dark:bg-gray-800 w-12 h-12 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
              {card.icon}
            </div>
            <h3 className="text-xl md:text-2xl font-serif mb-3">{card.title}</h3>
            <p className="text-sm opacity-80 leading-relaxed mb-8">{card.description}</p>
            
            <div className="mt-auto flex items-center gap-2 text-sm font-semibold opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity transform sm:translate-y-2 sm:group-hover:translate-y-0">
              Try now <ArrowRight size={16} />
            </div>

            {/* Abstract Decorative blob */}
            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/20 dark:bg-black/10 rounded-full blur-3xl pointer-events-none" />
          </div>
        ))}
      </div>

    </div>
  );
};

export default Dashboard;