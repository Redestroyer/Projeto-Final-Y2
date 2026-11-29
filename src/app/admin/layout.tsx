'use client';

import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { Header } from '@/components/layout/Header';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (isLoading) return;

    if (isAuthenticated && user?.role === 'admin') {
      setAuthorized(true);
    } else {
      setAuthorized(false);
      router.replace('/login');
    }
  }, [isAuthenticated, isLoading, user, router]);

  if (!authorized) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent" />
      </div>
    );
  }

  const handleSidebarClose = () => setSidebarOpen(false);
  const handleLogout = async () => {
    await logout();
    router.replace('/login');
  };

  return (
    <div className="min-h-screen bg-gray-light">
      <Sidebar
        userRole="admin"
        userName={user?.name || 'Admin'}
        userEmail={user?.email || ''}
        onLogout={handleLogout}
        onClose={handleSidebarClose}
        isOpen={sidebarOpen}
      />

      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Header
          title=""
          onMenuClick={() => setSidebarOpen(true)}
          showMenuButton={true}
          userName={user?.name || 'Admin'}
          showNotifications={true}
          notificationCount={0}
          onProfileClick={() => router.push('/admin/profile')}
          onSettingsClick={() => router.push('/admin/settings')}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
