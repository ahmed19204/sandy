'use server';

import { redirect } from 'next/navigation';
import { createSession, deleteSession } from '@/lib/session';
import { ADMIN_PASSWORD } from '@/lib/config';

export async function login(formData: FormData) {
  const password = formData.get('password');

  if (password === ADMIN_PASSWORD) {
    await createSession();
    redirect('/admin/dashboard');
  } else {
    redirect('/admin/login?error=Invalid%20password');
  }
}

export async function logout() {
  await deleteSession();
  redirect('/');
}
