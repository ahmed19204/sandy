'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { CrownIcon } from '@/components/icons';
import {
  useUser,
  useAuth,
  useFirestore,
  initiateAnonymousSignIn,
  errorEmitter,
  FirestorePermissionError,
} from '@/firebase';
import { Loader2 } from 'lucide-react';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function LoginPage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();

  // Effect for creating user profile
  useEffect(() => {
    if (user && firestore) {
      const userDocRef = doc(firestore, 'users', user.uid);
      getDoc(userDocRef)
        .then((docSnap) => {
          if (!docSnap.exists()) {
            const newUserProfile = {
              id: user.uid,
              email: user.email || `anonymous-${user.uid}@example.com`,
              displayName: user.displayName || 'Admin',
              role: 'admin',
              totalPoints: 0,
            };
            setDoc(userDocRef, newUserProfile).catch((e) => {
              const permissionError = new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'create',
                requestResourceData: newUserProfile,
              });
              errorEmitter.emit('permission-error', permissionError);
            });
          }
        })
        .catch((e) => {
          const permissionError = new FirestorePermissionError({
            path: userDocRef.path,
            operation: 'get',
          });
          errorEmitter.emit('permission-error', permissionError);
        });
    }
  }, [user, firestore]);

  // Effect for redirecting
  useEffect(() => {
    if (!isUserLoading && user) {
      router.push('/admin/dashboard');
    }
  }, [user, isUserLoading, router]);

  const handleLogin = () => {
    initiateAnonymousSignIn(auth);
  };

  if (isUserLoading || user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-secondary">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-secondary">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mb-4 flex justify-center">
            <CrownIcon className="h-16 w-16 text-primary" />
          </div>
          <CardTitle className="text-2xl">Mom's Dashboard</CardTitle>
          <CardDescription>
            Enter the dashboard to manage tasks and rewards.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4"></CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleLogin} suppressHydrationWarning>
            Enter Dashboard
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
