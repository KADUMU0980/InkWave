import Link from 'next/link';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-gray-200 dark:border-dark-border bg-white dark:bg-dark-bg mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">IW</span>
              </div>
              <span className="font-heading font-bold text-xl gradient-text">InkWave</span>
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400 max-w-xs leading-relaxed">
              A modern blogging platform for creators, thinkers, and storytellers. Share your ideas with the world.
            </p>
            <div className="flex items-center gap-3 mt-4">
              {['Twitter', 'GitHub', 'RSS'].map((s) => (
                <a key={s} href="#"
                  className="text-xs text-gray-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                  {s}
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="font-semibold text-sm text-gray-900 dark:text-slate-100 mb-3">Explore</h3>
            <ul className="space-y-2">
              {[['/', 'Home'], ['/blog', 'Blog'], ['/write', 'Write']].map(([href, label]) => (
                <li key={href}>
                  <Link href={href}
                    className="text-sm text-gray-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-semibold text-sm text-gray-900 dark:text-slate-100 mb-3">Account</h3>
            <ul className="space-y-2">
              {[['/login', 'Sign In'], ['/register', 'Create Account']].map(([href, label]) => (
                <li key={href}>
                  <Link href={href}
                    className="text-sm text-gray-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-100 dark:border-dark-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-400 dark:text-slate-500">© {year} InkWave. All rights reserved.</p>
          <p className="text-xs text-gray-400 dark:text-slate-500">Built with Next.js & MongoDB</p>
        </div>
      </div>
    </footer>
  );
}
