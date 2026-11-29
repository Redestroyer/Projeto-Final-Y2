import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { jwtVerify } from 'jose';
import { getJwtSecret } from '@/lib/auth-config';

const roleDestinations: Record<string, string> = {
  admin: '/admin',
  professor: '/professor',
  student: '/student',
};

export default async function HomePage() {
  const token = (await cookies()).get('auth-token')?.value;

  if (token) {
    try {
      const { payload } = await jwtVerify(token, getJwtSecret());
      const destination = typeof payload.role === 'string'
        ? roleDestinations[payload.role]
        : undefined;

      if (destination) {
        redirect(destination);
      }
    } catch {
      
    }
  }

  redirect('/login');
}
