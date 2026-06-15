import LoginForm from '@/components/auth/LoginForm';

export const metadata = {
  title: 'Sign In',
  description: 'Sign in to your InkWave account',
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-md">
      <div className="glass rounded-3xl p-8 shadow-xl border border-white/20">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-xl">IW</span>
          </div>
          <h1 className="text-2xl font-heading font-bold text-gray-900 dark:text-slate-100">Welcome back</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Sign in to your InkWave account</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
