'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Power, PlusCircle, Pencil, Trash2, Loader2 } from 'lucide-react';
import { collection, doc } from 'firebase/firestore';
import { useRouter } from 'next/navigation';


import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import type { Task } from '@/lib/types';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';
import { useAuth, useCollection, useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';


const taskFormSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  description: z.string().optional(),
  points: z.coerce.number().min(0, 'Points must be a positive number.'),
  penaltyPoints: z.coerce.number().min(0, 'Penalty points must be a positive number.'),
  type: z.enum(['daily', 'weekly']),
});

type TaskFormData = z.infer<typeof taskFormSchema>;


export default function DashboardPage() {
    const { toast } = useToast();
    const auth = useAuth();
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const router = useRouter();

    const userProfileRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, 'users', user.uid);
    }, [firestore, user]);

    const { data: userProfile, isLoading: isUserProfileLoading } = useDoc<{ role: 'admin' | 'child' }>(userProfileRef);

    const tasksCollection = useMemoFirebase(() => {
      if (!user) return null; // Don't query if user is not authenticated
      return collection(firestore, 'tasks');
    }, [firestore, user]);
    const { data: tasks, isLoading: areTasksLoading } = useCollection<Task>(tasksCollection);
    
    const [dialogTask, setDialogTask] = useState<Task | 'new' | null>(null);
    const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

    const isAdmin = userProfile?.role === 'admin';

    const form = useForm<TaskFormData>({
        resolver: zodResolver(taskFormSchema),
        defaultValues: {
            title: '',
            description: '',
            points: 10,
            penaltyPoints: 0,
            type: 'daily',
        },
    });

    useEffect(() => {
      if (!isUserLoading && !user) {
        router.push('/admin/login');
      }
    }, [user, isUserLoading, router]);

    useEffect(() => {
        if (dialogTask === 'new') {
            form.reset({
                title: '',
                description: '',
                points: 10,
                penaltyPoints: 0,
                type: 'daily',
            });
        } else if (dialogTask) {
            form.reset(dialogTask);
        }
    }, [dialogTask, form]);


    const handleFormSubmit = (data: TaskFormData) => {
        if (!tasksCollection || !isAdmin) return;
        if (dialogTask && dialogTask !== 'new') {
            // Editing existing task
            const taskRef = doc(firestore, 'tasks', dialogTask.id);
            const updatedTask = { ...data };
            updateDocumentNonBlocking(taskRef, updatedTask);
            toast({ title: 'Task Updated', description: `"${data.title}" has been updated.` });
        } else {
            // Adding new task
            const newTask = {
                ...data,
                description: data.description || '',
                isActive: true, // New tasks are active by default
            };
            addDocumentNonBlocking(tasksCollection, newTask);
            toast({ title: 'Task Added', description: `"${data.title}" has been created.` });
        }
        setDialogTask(null);
    };

    const handleDeleteConfirm = () => {
        if (taskToDelete && isAdmin) {
            const taskRef = doc(firestore, 'tasks', taskToDelete.id);
            deleteDocumentNonBlocking(taskRef);
            toast({ title: 'Task Deleted', description: `"${taskToDelete.title}" has been deleted.`, variant: 'destructive' });
            setTaskToDelete(null);
        }
    };
    
    const handleToggleActive = (taskId: string, active: boolean) => {
        if (!isAdmin) return;
        const taskRef = doc(firestore, 'tasks', taskId);
        updateDocumentNonBlocking(taskRef, { isActive: active });
        const task = tasks?.find(t => t.id === taskId);
        if (task) {
          toast({ title: 'Task status updated', description: `${task.title} is now ${active ? 'active' : 'inactive'}.` });
        }
    };

    const handleLogout = async () => {
      await auth.signOut();
    }
    
  if (isUserLoading || isUserProfileLoading || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-secondary">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle className="text-2xl">Admin Dashboard</CardTitle>
            <CardDescription>
              Welcome, Mom! Manage tasks and rewards from here.
            </CardDescription>
            {!isAdmin && !isUserProfileLoading && (
                <p className="text-sm text-destructive pt-2">
                    You do not have permission to manage tasks. Please contact support if you believe this is an error.
                </p>
            )}
          </div>
          <div className="flex items-center gap-2">
             <Button onClick={() => setDialogTask('new')} disabled={!isAdmin}>
                <PlusCircle className="mr-2 h-4 w-4" />
                Add New Task
             </Button>
             <Button variant="outline" onClick={handleLogout}>
                <Power className="mr-2 h-4 w-4" /> Logout
             </Button>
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
                    {areTasksLoading && <TableRow><TableCell colSpan={5} className="text-center">Loading tasks...</TableCell></TableRow>}
                    {!areTasksLoading && tasks?.map(task => (
                        <TableRow key={task.id}>
                            <TableCell className="font-medium">{task.title}</TableCell>
                            <TableCell>
                                <Badge variant={task.type === 'daily' ? 'secondary' : 'outline'} className="capitalize">
                                    {task.type}
                                </Badge>
                            </TableCell>
                            <TableCell>{task.points}</TableCell>
                            <TableCell>
                                <Switch 
                                    checked={task.isActive} 
                                    onCheckedChange={(checked) => handleToggleActive(task.id, checked)}
                                    id={`active-switch-${task.id}`} 
                                    aria-label="Toggle task status"
                                    disabled={!isAdmin} 
                                />
                            </TableCell>
                            <TableCell className="text-right">
                                <Button variant="ghost" size="icon" aria-label="Edit task" onClick={() => setDialogTask(task)} disabled={!isAdmin}>
                                    <Pencil className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" aria-label="Delete task" onClick={() => setTaskToDelete(task)} disabled={!isAdmin}>
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogTask !== null} onOpenChange={(open) => !open && setDialogTask(null)}>
        <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
                <DialogTitle>{dialogTask === 'new' ? 'Add New Task' : 'Edit Task'}</DialogTitle>
                <DialogDescription>
                    {dialogTask === 'new' ? 'Fill in the details for the new task.' : 'Edit the details of the task.'}
                </DialogDescription>
            </DialogHeader>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4 py-4">
                    <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Title</FormLabel>
                                <FormControl>
                                    <Input placeholder="e.g. Make your bed" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                    <Textarea placeholder="e.g. Make your bed neatly every morning." {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="grid grid-cols-2 gap-4">
                        <FormField
                            control={form.control}
                            name="points"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Points</FormLabel>
                                    <FormControl>
                                        <Input type="number" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="penaltyPoints"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Penalty Points</FormLabel>
                                    <FormControl>
                                        <Input type="number" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                     <FormField
                        control={form.control}
                        name="type"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Type</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                <SelectValue placeholder="Select a task type" />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="daily">Daily</SelectItem>
                                <SelectItem value="weekly">Weekly</SelectItem>
                            </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => setDialogTask(null)}>Cancel</Button>
                        <Button type="submit" disabled={!isAdmin}>Save Changes</Button>
                    </DialogFooter>
                </form>
            </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
       <AlertDialog open={taskToDelete !== null} onOpenChange={(open) => !open && setTaskToDelete(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the task: "{taskToDelete?.title}".
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setTaskToDelete(null)}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDeleteConfirm} className="bg-destructive hover:bg-destructive/90 text-destructive-foreground">Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    </div>
  );
}
