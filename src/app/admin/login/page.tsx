import { login } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CrownIcon } from '@/components/icons';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

export default function LoginPage({
  searchParams,
}: {
  searchParams?: { error?: string };
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-secondary">
      <Card className="w-full max-w-sm">
        <form action={login}>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
                <CrownIcon className="w-16 h-16 text-primary" />
            </div>
            <CardTitle className="text-2xl">Mom's Dashboard</CardTitle>
            <CardDescription>
              Enter the password to manage tasks and rewards.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {searchParams?.error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Login Failed</AlertTitle>
                <AlertDescription>{searchParams.error}</AlertDescription>
              </Alert>
            )}
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                name="password"
                required
              />
            </div>
          </CardContent>
          <CardFooter>
            <Button className="w-full" type="submit">
              Unlock Dashboard
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
