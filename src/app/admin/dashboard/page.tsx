import { logout } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Power } from 'lucide-react';

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-2xl">Admin Dashboard</CardTitle>
          <CardDescription>
            Welcome, Mom! Manage tasks and rewards from here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={logout}>
            <Button variant="outline" type="submit">
              <Power className="mr-2 h-4 w-4" /> Logout
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
