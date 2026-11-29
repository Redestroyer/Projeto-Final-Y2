import { NextResponse } from 'next/server';

export async function POST() {
  
  
  const response = NextResponse.json({ data: { success: true } });

  response.cookies.delete('auth-token');
  response.cookies.delete('refresh-token');

  return response;
}
