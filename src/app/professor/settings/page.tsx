'use client';

import { useEffect, useState } from 'react';
import { PageHeader } from '@/components/layout/PageHeader';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { FormInput, FormTextarea } from '@/components/forms/FormField';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/Toast';

export default function ProfessorSettingsPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: '',
  });

  useEffect(() => {
    setMounted(true);
    if (!isLoading && !isAuthenticated) {
      router.push('/login');
    } else if (!isLoading && isAuthenticated && user?.role !== 'professor') {
      if (user?.role === 'admin') {
        router.push('/admin');
      } else if (user?.role === 'student') {
        router.push('/student');
      }
    }
  }, [isAuthenticated, isLoading, user?.role, router]);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        bio: '',
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };

      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers,
        credentials: 'include',
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
        }),
      });

      if (res.ok) {
        toast({ type: 'success', title: 'Sucesso', message: 'Configurações salvas com sucesso' });
      } else {
        const data = await res.json();
        toast({ type: 'error', title: 'Erro', message: data.error?.message || 'Erro ao salvar configurações' });
      }
    } catch (err) {
      console.error('Failed to save settings:', err);
      toast({ type: 'error', title: 'Erro', message: 'Erro ao salvar configurações' });
    } finally {
      setIsSaving(false);
    }
  };

  if (!mounted || isLoading) {
    return (
      <div className="min-h-screen bg-gray-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-600 border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== 'professor') {
    return null;
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="Configurações" description="Gerencie suas preferências e configurações da conta" />

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardHeader>
            <h2 className="text-lg font-semibold text-text-primary">Perfil</h2>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormInput
              label="Nome completo"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Seu nome"
            />
            <FormInput
              label="E-mail"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="seu@email.com"
            />
            <FormTextarea
              label="Bio (opcional)"
              name="bio"
              value={formData.bio}
              onChange={handleChange}
              rows={4}
              placeholder="Conte um pouco sobre você..."
            />
          </CardContent>
          <CardFooter className="flex justify-end">
            <Button type="submit" isLoading={isSaving}>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Salvar Alterações
            </Button>
          </CardFooter>
        </Card>

        <Card className="border-red-200">
          <CardHeader>
            <h2 className="text-lg font-semibold text-red-600">Zona de Perigo</h2>
          </CardHeader>
          <CardContent>
            <p className="text-text-secondary mb-4">
              Ações irreversíveis. Tenha cuidado ao prosseguir.
            </p>
            <Button variant="danger" onClick={() => toast({ type: 'info', title: 'Em desenvolvimento', message: 'Funcionalidade em desenvolvimento' })}>
              Excluir Conta
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}