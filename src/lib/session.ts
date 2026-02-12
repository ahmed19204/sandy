import 'server-only';
import { cookies } from 'next/headers';
import { SignJWT, jwtVerify } from 'jose';
import { ADMIN_PASSWORD, AUTH_SECRET } from '@/lib/config';

const secretKey = new TextEncoder().encode(AUTH_SECRET);
const cookieName = 'sandy_session';

interface SessionPayload {
  isAuthenticated: boolean;
  expires: Date;
}

export async function createSession() {
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const session: SessionPayload = {
    isAuthenticated: true,
    expires,
  };

  const token = await new SignJWT(session)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secretKey);

  cookies().set(cookieName, token, {
    expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
}

export async function getSession(): Promise<SessionPayload & { isAuthenticated: boolean }> {
  const token = cookies().get(cookieName)?.value;

  if (!token) {
    return { isAuthenticated: false, expires: new Date(0) };
  }

  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ['HS256'],
    });

    return { 
      isAuthenticated: true,
      expires: new Date(payload.exp! * 1000)
    };
  } catch (error) {
    return { isAuthenticated: false, expires: new Date(0) };
  }
}

export async function deleteSession() {
  cookies().delete(cookieName);
}
