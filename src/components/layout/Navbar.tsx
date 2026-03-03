import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Menu, X, User as UserIcon, Sun, Moon } from 'lucide-react';

export function Navbar() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    } else {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.classList.remove('dark');
      localStorage.theme = 'light';
      setIsDark(false);
    } else {
      document.documentElement.classList.add('dark');
      localStorage.theme = 'dark';
      setIsDark(true);
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-bg-card-dark sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 justify-between">
          <div className="flex">
            <Link to="/" className="flex flex-shrink-0 items-center">
              <span className="text-2xl font-bold text-primary">lrig</span>
            </Link>
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link
                to="/"
                className={`inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 ${
                  isActive('/') ? 'border-primary text-text-heading dark:text-white' : 'border-transparent text-text-sub hover:text-text-heading dark:hover:text-white'
                }`}
              >
                Home
              </Link>
              <Link
                to="/explore"
                className={`inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 ${
                  isActive('/explore') ? 'border-primary text-text-heading dark:text-white' : 'border-transparent text-text-sub hover:text-text-heading dark:hover:text-white'
                }`}
              >
                Explore
              </Link>
              {user && (
                <Link
                  to={user.role === 'admin' ? '/admin' : '/dashboard'}
                  className={`inline-flex items-center px-1 pt-1 text-sm font-medium border-b-2 ${
                    isActive('/dashboard') || isActive('/admin') ? 'border-primary text-text-heading dark:text-white' : 'border-transparent text-text-sub hover:text-text-heading dark:hover:text-white'
                  }`}
                >
                  Dashboard
                </Link>
              )}
            </div>
          </div>
          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="text-text-sub hover:text-text-heading dark:text-slate-400 dark:hover:text-white">
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            {user ? (
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
                  ) : null}
                  <span className="text-sm text-text-sub dark:text-slate-400">Hi, {user.name}</span>
                </div>
                <Button variant="outline" size="sm" onClick={logout}>
                  Logout
                </Button>
              </div>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Register</Button>
                </Link>
              </>
            )}
          </div>
          <div className="-mr-2 flex items-center sm:hidden">
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="mr-2 text-text-sub">
              {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="inline-flex items-center justify-center rounded-md p-2 text-text-sub hover:bg-slate-100 hover:text-text-heading focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary dark:hover:bg-slate-800 dark:text-slate-400 dark:hover:text-white"
            >
              <span className="sr-only">Open main menu</span>
              {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="sm:hidden bg-white dark:bg-bg-card-dark border-b border-slate-200 dark:border-slate-800">
          <div className="space-y-1 pb-3 pt-2">
            <Link
              to="/"
              className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-text-sub hover:border-slate-300 hover:bg-slate-50 hover:text-text-heading dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/explore"
              className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-text-sub hover:border-slate-300 hover:bg-slate-50 hover:text-text-heading dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
              onClick={() => setIsOpen(false)}
            >
              Explore
            </Link>
            {user && (
              <Link
                to={user.role === 'admin' ? '/admin' : '/dashboard'}
                className="block border-l-4 border-transparent py-2 pl-3 pr-4 text-base font-medium text-text-sub hover:border-slate-300 hover:bg-slate-50 hover:text-text-heading dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                onClick={() => setIsOpen(false)}
              >
                Dashboard
              </Link>
            )}
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pb-3 pt-4">
            {user ? (
              <div className="flex items-center px-4">
                <div className="flex-shrink-0">
                  {user.profileImage ? (
                    <img src={user.profileImage} alt={user.name} className="h-10 w-10 rounded-full object-cover" />
                  ) : (
                    <UserIcon className="h-10 w-10 rounded-full bg-slate-100 dark:bg-slate-800 p-2 text-text-sub dark:text-slate-400" />
                  )}
                </div>
                <div className="ml-3">
                  <div className="text-base font-medium text-text-heading dark:text-white">{user.name}</div>
                  <div className="text-sm font-medium text-text-sub dark:text-slate-400">{user.email}</div>
                </div>
                <Button variant="outline" size="sm" className="ml-auto" onClick={() => { logout(); setIsOpen(false); }}>
                  Logout
                </Button>
              </div>
            ) : (
              <div className="mt-3 space-y-1 px-2">
                <Link to="/login" onClick={() => setIsOpen(false)}>
                  <Button variant="ghost" className="w-full justify-start">Login</Button>
                </Link>
                <Link to="/register" onClick={() => setIsOpen(false)}>
                  <Button className="w-full justify-start">Register</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
