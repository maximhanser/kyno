'use client';

export function StatusBadge({ status }: { status: 'draft' | 'incomplete' | 'to_review' | 'ready' }) {
  const statusMap = {
    draft: { label: 'Brouillon', color: 'bg-gray-100 text-gray-800' },
    incomplete: { label: 'Incomplet', color: 'bg-yellow-100 text-yellow-800' },
    to_review: { label: 'À revoir', color: 'bg-orange-100 text-orange-800' },
    ready: { label: 'Prêt', color: 'bg-green-100 text-green-800' },
  };

  const { label, color } = statusMap[status];

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${color}`}>
      {label}
    </span>
  );
}

export function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="w-full bg-gray-200 rounded-full h-2">
      <div
        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-white rounded-lg border border-gray-200 ${className}`}>
      {children}
    </div>
  );
}

export function Button({ 
  children, 
  variant = 'primary',
  disabled = false,
  className = '',
  ...props 
}: { 
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  className?: string;
  [key: string]: any;
}) {
  const variants = {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-900',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
  };

  return (
    <button 
      className={`px-4 py-2 rounded-lg font-medium transition-colors ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
