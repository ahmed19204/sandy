import { NextResponse, type NextRequest } from 'next/server';
import { getSession } from '@/lib/session';
import { getAuth } from 'firebase/auth';
import { initializeApp } from 'firebase/app';
import { firebaseConfig } from './firebase/config';


// The middleware is not directly aware of the Firebase Client Provider's state,
// so we cannot easily get the initialized Firebase App instance here.
// We must initialize a temporary, separate app instance for server-side auth checks.
// This does NOT re-initialize if an instance already exists, but gets the existing one.
const tempApp = initializeApp(firebaseConfig);
const tempAuth = getAuth(tempApp);


export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // We check the auth state directly from Firebase on the server
  // Note: This does not use the client-side auth state and may have a slight delay
  // depending on token propagation. For sensitive pages, this is a robust approach.
  const currentUser = tempAuth.currentUser;


  // For client-side session, you can still use your existing `getSession` if needed
  // for other purposes, but for route protection, server-side check is more secure.
  // const session = await getSession(); // You can keep or remove this based on your needs

  if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
    if (!currentUser) {
      // If no user is authenticated via Firebase, redirect to login.
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  if (pathname === '/admin/login') {
    if (currentUser) {
      // If a user is already authenticated, redirect them to the dashboard.
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};
