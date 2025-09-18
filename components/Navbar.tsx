
import React from 'react';
import { NavLink } from 'react-router-dom';
import { BookOpen, CheckSquare, LayoutDashboard, Sparkles, FileJson } from 'lucide-react';

const NavItem: React.FC<{ to: string; icon: React.ReactNode; label: string }> = ({ to, icon, label }) => {
  const activeClass = 'text-primary-500';
  const inactiveClass = 'text-gray-500 dark:text-gray-400 hover:text-primary-500 dark:hover:text-primary-400';

  return (
    <NavLink
      to={to}
      className={({ isActive }) => `${isActive ? activeClass : inactiveClass} flex flex-col items-center justify-center transition-colors duration-200`}
    >
      {icon}
      <span className="text-xs font-medium mt-1">{label}</span>
    </NavLink>
  );
};

const Navbar: React.FC = () => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 shadow-lg">
      <div className="container mx-auto h-16 grid grid-cols-5">
        <NavItem to="/dashboard" icon={<LayoutDashboard size={24} />} label="Dashboard" />
        <NavItem to="/study" icon={<BookOpen size={24} />} label="Study" />
        <NavItem to="/mcq" icon={<CheckSquare size={24} />} label="MCQs" />
        <NavItem to="/ai-generator" icon={<Sparkles size={24} />} label="AI Gen" />
        <NavItem to="/irpwm-test" icon={<FileJson size={24} />} label="IRPWM Test" />
      </div>
    </nav>
  );
};

export default Navbar;
