'use client';

import React, { useState } from 'react';
import { Lock, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PasswordInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  className?: string;
}

export function PasswordInput({
  value,
  onChange,
  placeholder = '••••••••',
  className,
  ...props
}: PasswordInputProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative group">
      <Lock className="w-4 h-4 text-zinc-500 group-focus-within:text-indigo-400 absolute left-3 top-3 transition-colors duration-200" />
      
      <input
        {...props}
        type={showPassword ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cn(
          'w-full bg-zinc-900/80 border border-zinc-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 rounded-xl pl-9 pr-10 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition-all duration-200',
          className
        )}
      />

      <button
        type="button"
        onClick={() => setShowPassword((prev) => !prev)}
        className="absolute right-3 top-2.5 p-1 rounded-lg text-zinc-500 hover:text-indigo-300 hover:bg-zinc-800/60 focus:outline-none transition-all duration-200 active:scale-90"
        title={showPassword ? 'Hide password' : 'Show password'}
        aria-label={showPassword ? 'Hide password' : 'Show password'}
      >
        <div className="relative w-4 h-4 flex items-center justify-center">
          <Eye
            className={cn(
              'w-4 h-4 absolute transition-all duration-300 transform',
              showPassword
                ? 'opacity-100 scale-100 rotate-0 text-indigo-400'
                : 'opacity-0 scale-50 -rotate-45 pointer-events-none'
            )}
          />
          <EyeOff
            className={cn(
              'w-4 h-4 absolute transition-all duration-300 transform',
              !showPassword
                ? 'opacity-100 scale-100 rotate-0 text-zinc-400'
                : 'opacity-0 scale-50 rotate-45 pointer-events-none'
            )}
          />
        </div>
      </button>
    </div>
  );
}
