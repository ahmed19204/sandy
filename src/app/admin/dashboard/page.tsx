'use client';

import { logout } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Power, PlusCircle, Pencil, Trash2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { mockTasks } from '@/lib/mock-data';
import { Switch } from '@/components/ui/switch';

export default function DashboardPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle className="text-2xl">Admin Dashboard</CardTitle>
            <CardDescription>
              Welcome, Mom! Manage tasks and rewards from here.
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
             <Button>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Task
             </Button>
             <form action={logout}>
                <Button variant="outline" type="submit">
                  <Power className="mr-2 h-4 w-4" /> Logout
                </Button>
              </form>
          </div>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-[40%]">Title</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Points</TableHead>
                        <TableHead>Active</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {mockTasks.map(task => (
                        <TableRow key={task.id}>
                            <TableCell className="font-medium">{task.title}</TableCell>
                            <TableCell>
                                <Badge variant={task.type === 'daily' ? 'secondary' : 'outline'} className="capitalize">
                                    {task.type}
                                </Badge>
                            </TableCell>
                            <TableCell>{task.points}</TableCell>
                            <TableCell>
                                <Switch checked={task.isActive} id={`active-switch-${task.id}`} aria-label="Toggle task status" disabled />
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" aria-label="Edit task">
                                    <Pencil className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label="Delete task">
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
