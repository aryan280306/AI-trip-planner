'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Compass, LayoutDashboard, MessageSquarePlus, LogOut, User as UserIcon } from 'lucide-react';
import { useSupabase } from '@/hooks/useSupabase';
import { cn } from '@/utils/helpers';

export default function Sidebar() {
  const pathname = usePathname();
  const { user, signOut } = useSupabase();

  const navItems = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      name: 'AI Planner',
      href: '/chat',
      icon: MessageSquarePlus,
    },
  ];

  return (
    <aside className="w-64 border-r border-slate-100 bg-white h-screen flex flex-col justify-between sticky top-0">
      <div className="p-6">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 mb-8">
          <div className="bg-sky-50 p-2 rounded-xl border border-sky-100">
            <Compass className="h-6 w-6 text-primary animate-pulse" />
          </div>
          <span className="font-bold text-lg text-slate-800 tracking-tight">
            Voyage<span className="text-primary">AI</span>
          </span>
        </Link>

        {/* Navigation Items */}
        <nav className="space-y-1.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200',
                  isActive
                    ? 'bg-sky-50/70 text-primary border-l-4 border-primary pl-3'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                )}
              >
                <Icon className={cn('h-5 w-5', isActive ? 'text-primary' : 'text-slate-400')} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User Footer Profile */}
      <div className="p-4 border-t border-slate-50 flex flex-col gap-3">
        {user && (
          <div className="flex items-center gap-3 px-2 py-1.5">
            <div className="h-9 w-9 rounded-full bg-sky-50 border border-sky-100 flex items-center justify-center text-primary font-semibold text-sm shadow-inner uppercase">
              {user.email ? user.email.charAt(0) : <UserIcon className="h-4 w-4" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-700 truncate">
                {user.email?.split('@')[0]}
              </p>
              <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
            </div>
          </div>
        )}

        <button
          onClick={signOut}
          className="flex w-full items-center gap-2 px-3 py-2.5 text-xs font-medium text-slate-500 hover:text-red-600 rounded-xl hover:bg-red-50/50 transition-all"
        >
          <LogOut className="h-4 w-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
