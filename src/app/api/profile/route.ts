import { NextRequest, NextResponse } from 'next/server';
import { queryOne, execute } from '@/lib/db';
import { getAuthUser } from '@/lib/auth-middleware';

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: { message: 'Não autorizado' } }, { status: 401 });
    }

    
    const user = await queryOne<{
      CPF: string;
      Nome: string;
      Email: string;
      Telefone: string | null;
      dataNasc: string | Date | null;
      Sexo: string | null;
    }>('SELECT CPF, Nome, Email, Telefone, dataNasc, Sexo FROM Usuario WHERE CPF = ?', [authUser.sub]);

    if (!user) {
      return NextResponse.json({ error: { message: 'Usuário não encontrado' } }, { status: 404 });
    }

    return NextResponse.json({ data: user });
  } catch (error) {
    console.error('Failed to fetch profile:', error);
    return NextResponse.json({ error: { message: 'Erro ao buscar perfil' } }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser) {
      return NextResponse.json({ error: { message: 'Não autorizado' } }, { status: 401 });
    }

    const body = await request.json();
    const { name, email } = body;

    
    if (!name || !name.trim()) {
      return NextResponse.json({ error: { message: 'Nome é obrigatório' } }, { status: 400 });
    }
    if (!email || !email.trim()) {
      return NextResponse.json({ error: { message: 'E-mail é obrigatório' } }, { status: 400 });
    }

    
    const existingUser = await queryOne<{ CPF: string }>(
      'SELECT CPF FROM Usuario WHERE Email = ? AND CPF != ?',
      [email, authUser.sub]
    );

    if (existingUser) {
      return NextResponse.json({ error: { message: 'E-mail já está em uso por outro usuário' } }, { status: 400 });
    }

    
    await execute(
      'UPDATE Usuario SET Nome = ?, Email = ? WHERE CPF = ?',
      [name.trim(), email.trim(), authUser.sub]
    );

    return NextResponse.json({
      data: { message: 'Perfil atualizado com sucesso' },
    });
  } catch (error) {
    console.error('Failed to update profile:', error);
    return NextResponse.json({ error: { message: 'Erro ao atualizar perfil' } }, { status: 500 });
  }
}