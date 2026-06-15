'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';

function PasswordStrength({ password }) {
  const score = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['', 'bg-red-400', 'bg-amber-400', 'bg-blue-400', 'bg-emerald-400'];

  if (!password) return null;

  return (
    <div className="space-y-1 mt-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= score ? colors[score] : 'bg-gray-200 dark:bg-slate-700'}`} />
        ))}
      </div>
      <p className={`text-xs ${colors[score].replace('bg-', 'text-')}`}>{labels[score]}</p>
    </div>
  );
}

export default function RegisterForm() {
  const router   = useRouter();
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [errors,   setErrors]   = useState({});
  const [loading,  setLoading]  = useState(false);
  const [shake,    setShake]    = useState(false);
  const [success,  setSuccess]  = useState(false);

  function validate() {
    const e = {};
    if (!name.trim())          e.name     = 'Name is required';
    if (!email.trim())         e.email    = 'Email is required';
    if (password.length < 6)   e.password = 'At least 6 characters';
    return e;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) {
      setErrors(errs);
      setShake(true);
      setTimeout(() => setShake(false), 500);
      return;
    }
    setErrors({});
    setLoading(true);

    const res  = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();

    if (!res.ok) {
      setErrors({ general: data.error || 'Registration failed' });
      setShake(true);
      setTimeout(() => setShake(false), 500);
      setLoading(false);
      return;
    }

    // Auto sign in
    await signIn('credentials', { email, password, redirect: false });
    setSuccess(true);
    setTimeout(() => router.push('/'), 800);
    setLoading(false);
  }

  return (
    <motion.div
      animate={shake ? { x: [-10, 10, -8, 8, -5, 5, 0] } : { x: 0 }}
      transition={{ duration: 0.4 }}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AnimatePresence>
          {errors.general && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200
                         text-sm text-red-700 dark:text-red-400 text-center"
            >
              {errors.general}
            </motion.div>
          )}
          {success && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200
                         text-sm text-emerald-700 dark:text-emerald-400 text-center flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Account created! Welcome 🎉
            </motion.div>
          )}
        </AnimatePresence>

        <Input id="name" label="Full name" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} required />
        <Input id="email" type="email" label="Email address" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} required autoComplete="email" />
        <div>
          <Input id="password" type="password" label="Password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} required autoComplete="new-password" />
          <PasswordStrength password={password} />
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Create Account
        </Button>

        <p className="text-center text-sm text-gray-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link href="/login" className="text-primary-600 dark:text-primary-400 hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </form>
    </motion.div>
  );
}
