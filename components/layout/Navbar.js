'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeToggle from '@/components/ui/ThemeToggle';
import Avatar from '@/components/ui/Avatar';
import SearchBar from '@/components/blog/SearchBar';

export default function Navbar() {
  const { data: session } = useSession();
  const [scrolled,      setScrolled]      = useState(false);
  const [mobileOpen,    setMobileOpen]    = useState(false);
  const [profileOpen,   setProfileOpen]   = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { href: '/',          label: 'Home' },
    { href: '/blog',      label: 'Blog' },
  ];

  return (
    <motion.nav
      initial={false}
      animate={{ height: scrolled ? 56 : 72 }}
      transition={{ duration: 0.3 }}
      className="sticky top-0 z-40 w-full border-b border-gray-200/60 dark:border-dark-border/60
                 bg-white/80 dark:bg-dark-bg/80 backdrop-blur-xl"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 flex-shrink-0">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
            <span className="text-white font-bold text-sm">IW</span>
          </div>
          <span className="font-heading font-bold text-xl gradient-text hidden sm:block">InkWave</span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-6">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href}
              className="text-sm font-medium text-gray-600 dark:text-slate-400
                         hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
              {l.label}
            </Link>
          ))}
        </div>

        {/* Search */}
        <div className="flex-1 max-w-xs hidden md:block">
          <SearchBar />
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          <ThemeToggle />

          {session?.user ? (
            <>
              <Link href="/write"
                className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium
                           bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-glow
                           hover:from-primary-600 hover:to-accent-600 transition-all">
                ✍️ Write
              </Link>

              {/* Profile dropdown */}
              <div className="relative">
                <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-2">
                  <Avatar src={session.user.avatar || session.user.image} name={session.user.name} size="sm" />
                </button>
                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-52 rounded-xl bg-white dark:bg-dark-card
                                 border border-gray-100 dark:border-dark-border shadow-xl z-50"
                    >
                      <div className="p-3 border-b border-gray-100 dark:border-dark-border">
                        <p className="font-semibold text-sm text-gray-900 dark:text-slate-100 truncate">{session.user.name}</p>
                        <p className="text-xs text-gray-500 dark:text-slate-400 truncate">{session.user.email}</p>
                      </div>
                      <div className="p-1">
                        <DropItem href={`/profile/${session.user.id}`} onClick={() => setProfileOpen(false)}>My Profile</DropItem>
                        <DropItem href="/write" onClick={() => setProfileOpen(false)}>New Post</DropItem>
                        {session.user.role === 'admin' && (
                          <DropItem href="/admin" onClick={() => setProfileOpen(false)}>Admin Dashboard</DropItem>
                        )}
                        <button
                          onClick={() => { signOut({ callbackUrl: '/' }); setProfileOpen(false); }}
                          className="w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400
                                     hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                        >
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link href="/login"
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-slate-300 hover:text-primary-600 transition-colors">
                Sign In
              </Link>
              <Link href="/register"
                className="px-4 py-2 rounded-full text-sm font-medium
                           bg-gradient-to-r from-primary-500 to-accent-500 text-white shadow-glow
                           hover:from-primary-600 hover:to-accent-600 transition-all">
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <motion.div animate={mobileOpen ? 'open' : 'closed'} className="space-y-1.5">
              <motion.span variants={{ open: { rotate: 45, y: 7 }, closed: { rotate: 0, y: 0 } }}
                className="block w-5 h-0.5 bg-gray-700 dark:bg-slate-300 transition-transform" />
              <motion.span variants={{ open: { opacity: 0 }, closed: { opacity: 1 } }}
                className="block w-5 h-0.5 bg-gray-700 dark:bg-slate-300" />
              <motion.span variants={{ open: { rotate: -45, y: -7 }, closed: { rotate: 0, y: 0 } }}
                className="block w-5 h-0.5 bg-gray-700 dark:bg-slate-300 transition-transform" />
            </motion.div>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-gray-200 dark:border-dark-border bg-white dark:bg-dark-bg px-4 pb-4"
          >
            <div className="pt-3">
              <SearchBar onSelect={() => setMobileOpen(false)} />
            </div>
            <nav className="mt-3 flex flex-col gap-1">
              {navLinks.map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setMobileOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-slate-300
                             hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
                  {l.label}
                </Link>
              ))}
              {session?.user ? (
                <>
                  <Link href="/write" onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium text-primary-600 dark:text-primary-400
                               hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                    ✍️ Write a Post
                  </Link>
                  <Link href={`/profile/${session.user.id}`} onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-slate-300
                               hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors">
                    My Profile
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-slate-300">
                    Sign In
                  </Link>
                  <Link href="/register" onClick={() => setMobileOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium text-center
                               bg-gradient-to-r from-primary-500 to-accent-500 text-white">
                    Get Started
                  </Link>
                </>
              )}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

function DropItem({ href, children, onClick }) {
  return (
    <Link href={href} onClick={onClick}
      className="block px-3 py-2 text-sm text-gray-700 dark:text-slate-300
                 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
      {children}
    </Link>
  );
}
