'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';

export default function AdminProfilePage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    } else if (!isLoading && isAuthenticated && user?.role !== 'admin') {
      router.push('/login');
    }
  }, [isAuthenticated, isLoading, user?.role, router]);

  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    return null;
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="Meu Perfil" description="Informações da sua conta de administrador" />

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-text-primary">Informações da Conta</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-orange-100 flex items-center justify-center">
                <span className="text-orange-700 font-semibold text-2xl">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <h3 className="text-xl font-semibold text-text-primary">{user?.name}</h3>
                <p className="text-text-secondary">{user?.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-neutral">
              <div>
                <p className="text-sm text-text-secondary">Função</p>
                <p className="font-medium text-text-primary">
                  <Badge variant="default">Administrador</Badge>
                </p>
              </div>
              <div>
                <p className="text-sm text-text-secondary">ID</p>
                <p className="font-mono text-sm text-text-primary">{user?.id}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-text-primary">Permissões</h2>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">Gerenciar Professores</Badge>
              <Badge variant="outline">Gerenciar Alunos</Badge>
              <Badge variant="outline">Gerenciar Planos</Badge>
              <Badge variant="outline">Gerenciar Fichas de Treino</Badge>
              <Badge variant="outline">Gerenciar Pagamentos</Badge>
              <Badge variant="outline">Visualizar Relatórios</Badge>
              <Badge variant="outline">Configurações do Sistema</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}