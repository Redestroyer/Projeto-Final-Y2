'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: string | number;
  children?: NavItem[];
  roles?: string[];
}

export interface SidebarProps {
  userRole: 'admin' | 'professor' | 'student';
  userName: string;
  userEmail: string;
  userAvatar?: string;
  onLogout: () => void;
  onClose?: () => void;
  isOpen?: boolean;
  className?: string;
}

const adminNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: <DashboardIcon /> },
  { label: 'Professores', href: '/admin/professors', icon: <UsersIcon /> },
  { label: 'Alunos', href: '/admin/students', icon: <UserGroupIcon /> },
  { label: 'Planos', href: '/admin/plans', icon: <DocumentIcon /> },
  { label: 'Pagamentos', href: '/admin/payments', icon: <CreditCardIcon /> },
  { label: 'Relatórios', href: '/admin/reports', icon: <ChartIcon /> },
];

const professorNavItems: NavItem[] = [
  { label: 'Dashboard', href: '/professor', icon: <DashboardIcon /> },
  { label: 'Meus Alunos', href: '/professor/students', icon: <UserGroupIcon /> },
  { label: 'Exercícios', href: '/professor/exercises', icon: <DumbbellIcon /> },
  { label: 'Fichas de Treino', href: '/professor/workout-sheets', icon: <DocumentIcon /> },
];

const studentNavItems: NavItem[] = [
  { label: 'Início', href: '/student', icon: <HomeIcon /> },
  { label: 'Minhas Fichas', href: '/student/workout-sheets', icon: <DocumentIcon /> },
  { label: 'Treino', href: '/student/training', icon: <DumbbellIcon /> },
  { label: 'Progresso', href: '/student/progress', icon: <ChartIcon /> },
  { label: 'Pagamentos', href: '/student/payments', icon: <CreditCardIcon /> },
];


function DashboardIcon({ className }: { className?: string }) {
  return (
    <svg className={cn('w-5 h-5', className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  );
}

function UsersIcon({ className }: { className?: string }) {
  return (
    <svg className={cn('w-5 h-5', className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

function UserGroupIcon({ className }: { className?: string }) {
  return (
    <svg className={cn('w-5 h-5', className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
}

function DocumentIcon({ className }: { className?: string }) {
  return (
    <svg className={cn('w-5 h-5', className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
  );
}

function CreditCardIcon({ className }: { className?: string }) {
  return (
    <svg className={cn('w-5 h-5', className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
    </svg>
  );
}

function ChartIcon({ className }: { className?: string }) {
  return (
    <svg className={cn('w-5 h-5', className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}

function DumbbellIcon({ className }: { className?: string }) {
  return (
    <svg className={cn('w-5 h-5', className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.19 8.688a4.501 4.501 0 011.242 7.244l-4.5 4.5a4.501 4.501 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.501 4.501 0 00-6.364-6.364l-4.5 4.5a4.501 4.501 0 001.242 7.244" />
    </svg>
  );
}

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg className={cn('w-5 h-5', className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
}

function LogoutIcon({ className }: { className?: string }) {
  return (
    <svg className={cn('w-5 h-5', className)} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
}

export function Sidebar({ userRole, userName, userEmail, userAvatar, onLogout, onClose, isOpen = false, className }: SidebarProps) {
  const pathname = usePathname();
  const navItems = userRole === 'admin' ? adminNavItems : userRole === 'professor' ? professorNavItems : studentNavItems;

  
  const SidebarContent = () => (
    <aside className={cn(
      'fixed inset-y-0 left-0 z-40 w-64 bg-navy border-r border-navy/20 flex flex-col transition-transform duration-300',
      'lg:translate-x-0',
      
      'translate-x-[-100%] lg:translate-x-0',
      isOpen && 'translate-x-0',
      className
    )}>
      
      <div className="flex items-center justify-between h-16 px-6 border-b border-navy/20">
        <Link href={`/${userRole}`} className="flex items-center gap-2">
          <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"/>
            </svg>
          </div>
          <span className="text-xl font-bold text-white">Fit Control</span>
        </Link>
        
        <button
          onClick={onClose}
          className="lg:hidden p-2 rounded-lg text-gray-300 hover:text-white hover:bg-navy/30 transition-colors"
          aria-label="Fechar menu"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto" role="navigation" aria-label="Menu principal">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.children && item.children.some((child) => pathname === child.href));
          const hasChildren = item.children && item.children.length > 0;

          return (
            <Link
              key={item.href}
              href={hasChildren ? '#' : item.href}
              onClick={onClose}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-orange-600 text-white'
                  : 'text-gray-300 hover:text-white hover:bg-navy/30'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <span className="flex-shrink-0" aria-hidden="true">{item.icon}</span>
              <span className="flex-1 truncate">{item.label}</span>
              {item.badge && (
                <span className="flex-shrink-0 px-2 py-0.5 text-xs font-medium bg-orange-600 text-white rounded-full">
                  {item.badge}
                </span>
              )}
              {hasChildren && (
                <svg className={cn('w-4 h-4 flex-shrink-0 transition-transform', isActive && 'rotate-180')} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              )}
            </Link>
          );
        })}
      </nav>

      
      <div className="p-4 border-t border-navy/20">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-full bg-orange-600 flex items-center justify-center flex-shrink-0">
            {userAvatar ? (
              <img src={userAvatar} alt="" className="w-10 h-10 rounded-full" />
            ) : (
              <span className="text-white font-semibold text-lg">
                {userName.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{userName}</p>
            <p className="text-xs text-gray-400 truncate">{userEmail}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-navy/30 transition-colors"
        >
          <LogoutIcon />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );

  
  
  return (
    <>
      
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      
      <SidebarContent />
    </>
  );
}