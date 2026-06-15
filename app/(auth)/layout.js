export default function AuthLayout({ children }) {
  return (
    <div className="min-h-[calc(100vh-72px)] flex items-center justify-center
                    bg-gradient-to-br from-primary-50 via-white to-accent-50
                    dark:from-dark-bg dark:via-dark-bg dark:to-dark-card
                    px-4 py-12">
      {children}
    </div>
  );
}
