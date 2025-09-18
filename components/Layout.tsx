
import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import ThemeToggle from './ThemeToggle';
import { BrainCircuit } from 'lucide-react';

const Layout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <header className="fixed top-0 left-0 right-0 bg-white dark:bg-gray-800 shadow-md z-10">
        <div className="container mx-auto px-4 h-16 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <BrainCircuit className="h-8 w-8 text-primary-500" />
            <h1 className="text-xl font-bold text-gray-800 dark:text-white">Edu Master</h1>
          </div>
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-grow pt-16 pb-20 container mx-auto px-4 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Navbar />
    </div>
  );
};

export default Layout;
