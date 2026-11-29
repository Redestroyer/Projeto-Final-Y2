'use client';

import { useState, useEffect } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { useMobile } from '@/hooks/useMobile';
import { usePaymentStatus } from '@/hooks/usePaymentStatus';
import { BlockedScreen } from '@/components/student/BlockedScreen';
import { useRouter } from 'next/navigation';

export default function StudentBlockedPage() {
  const isMobile = useMobile('lg');
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const { isBlocked, daysOverdue, nextPayment } = usePaymentStatus();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent"></div>
      </div>
    );
  }

  
  if (!isBlocked) {
    useEffect(() => {
      router.push('/student');
    }, [router]);
    return null;
  }

  return (
    <BlockedScreen
      daysOverdue={daysOverdue}
      nextPayment={nextPayment}
      showButtons={true}
    />
  );
}