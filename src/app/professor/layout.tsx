'use client';

import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

export default function ProfessorLayout({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading, hasRole, logout } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    } else if (!isLoading && isAuthenticated && !hasRole('professor')) {
      
      if (hasRole('admin')) {
        router.push('/admin');
      } else if (hasRole('student')) {
        router.push('/student');
      }
    }
  }, [isAuthenticated, isLoading, hasRole, router]);

  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!isAuthenticated || !hasRole('professor')) {
    return null;
  }

  const handleSidebarClose = () => setSidebarOpen(false);
  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <div className="min-h-screen bg-gray-light">
      <Sidebar
        userRole="professor"
        userName={user!.name}
        userEmail={user!.email}
        userAvatar={user!.avatar}
        onLogout={handleLogout}
        onClose={handleSidebarClose}
        isOpen={sidebarOpen}
      />
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Header
          title="Fit Control"
          subtitle="Painel do Professor"
          userName={user!.name}
          userAvatar={user!.avatar}
          onMenuClick={() => setSidebarOpen(true)}
          showMenuButton={true}
          showNotifications={true}
          notificationCount={0}
          onProfileClick={() => router.push('/professor/profile')}
          onSettingsClick={() => router.push('/professor/settings')}
        />
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
