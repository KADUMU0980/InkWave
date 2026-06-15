import RegisterForm from '@/components/auth/RegisterForm';

export const metadata = {
  title: 'Create Account',
  description: 'Create a free InkWave account and start writing',
};

export default function RegisterPage() {
  return (
    <div className="w-full max-w-md">
      <div className="glass rounded-3xl p-8 shadow-xl border border-white/20">
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-xl">IW</span>
          </div>
          <h1 className="text-2xl font-heading font-bold text-gray-900 dark:text-slate-100">Create your account</h1>
          <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">Join thousands of writers on InkWave</p>
        </div>
        <RegisterForm />
      </div>
    </div>
  );
}
