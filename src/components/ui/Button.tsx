import * as React from 'react';
import { cn } from '@/utils/helpers';
import { Loader2 } from 'lucide-react';

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 transform active:scale-[0.98] hover:scale-[1.01]';
    
    const variants = {
      primary: 'bg-primary text-primary-foreground shadow-sm hover:bg-sky-500 shadow-sky-200/50 focus-visible:ring-primary',
      secondary: 'bg-secondary text-secondary-foreground hover:bg-slate-200 focus-visible:ring-slate-400',
      outline: 'border border-border bg-transparent text-foreground hover:bg-slate-50 focus-visible:ring-slate-300',
      ghost: 'bg-transparent text-foreground hover:bg-slate-100 focus-visible:ring-slate-300 active:scale-100 hover:scale-100', // flat ghost
      destructive: 'bg-destructive text-destructive-foreground hover:bg-red-600 focus-visible:ring-destructive',
    };

    const sizes = {
      sm: 'h-9 px-3 text-xs gap-1.5',
      md: 'h-11 px-5 text-sm gap-2',
      lg: 'h-13 px-7 text-base gap-2.5',
      icon: 'h-10 w-10 p-0 active:scale-95',
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin text-current shrink-0" />}
        {!isLoading && children}
        {isLoading && size !== 'icon' && <span className="ml-1.5">Loading...</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';
