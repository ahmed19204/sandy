import { NextResponse, type NextRequest } from 'next/server';

// This middleware is currently disabled to prevent redirect loops.
// Route protection is handled on the client-side in the respective page components.

export function middleware(request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  // Clearing the matcher means the middleware will not run on any routes.
  matcher: [],
};
