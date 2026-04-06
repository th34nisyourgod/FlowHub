import React from 'react';
import { FaMoon, FaSun } from 'react-icons/fa';
import useDarkMode from '../hooks/useDarkMode';

const DarkModeToggle = () => {
  const { isDark, toggleDarkMode } = useDarkMode();

  return (
    <button
      onClick={toggleDarkMode}
      className="fixed top-4 right-4 z-50 p-3 rounded-full bg-secondary-100 dark:bg-secondary-800 hover:bg-secondary-200 dark:hover:bg-secondary-700 transition-all duration-300 shadow-lg border-0 focus:ring-2 focus:ring-primary-500"
      aria-label="Toggle dark mode"
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      <div className="relative w-5 h-5 flex items-center justify-center">
        {isDark ? (
          <FaSun className="w-4 h-4 text-yellow-400 transition-all duration-300" />
        ) : (
          <FaMoon className="w-4 h-4 text-secondary-600 transition-all duration-300" />
        )}
      </div>
    </button>
  );
};

export default DarkModeToggle;
