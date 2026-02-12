'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Circle, Loader2 } from 'lucide-react';
import { format } from 'date-fns';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { Task, User, ChildTask } from '@/lib/types';
import { CrownIcon, SparkleIcon } from '@/components/icons';
import {
  useAuth,
  useCollection,
  useDoc,
  useFirestore,
  useMemoFirebase,
  useUser,
  initiateAnonymousSignIn,
  errorEmitter,
  FirestorePermissionError,
  updateDocumentNonBlocking,
  addDocumentNonBlocking,
  deleteDocumentNonBlocking,
} from '@/firebase';
import { collection, doc, getDoc, setDoc, query, where } from 'firebase/firestore';
import { placeholderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';

const pointsNeededForNextLevel = 200;

export default function TasksPage() {
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const userProfileRef = useMemoFirebase(() => {
    if (!user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: userProfile, isLoading: isUserProfileLoading } = useDoc<User>(userProfileRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [isUserLoading, user, auth]);

  useEffect(() => {
    if (user && firestore) {
      const userDocRef = doc(firestore, 'users', user.uid);
      getDoc(userDocRef)
        .then((docSnap) => {
          if (!docSnap.exists()) {
            const sandyAvatar = placeholderImages.find(img => img.id === 'sandy-avatar');
            const newUserProfile = {
              id: user.uid,
              email: user.email || `sandy-${user.uid}@example.com`,
              displayName: 'Sandy',
              role: 'child',
              totalPoints: 0,
              avatarUrl: sandyAvatar?.imageUrl || '',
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

  const tasksCollection = useMemoFirebase(() => {
    if (!user) return null;
    return collection(firestore, 'tasks');
  }, [firestore, user]);
  const { data: tasks, isLoading: areTasksLoading } = useCollection<Task>(tasksCollection);

  const today = format(new Date(), 'yyyy-MM-dd');

  const childTasksQuery = useMemoFirebase(() => {
    if (!user) return null;
    return query(
      collection(firestore, 'users', user.uid, 'childTasks'),
      where('date', '==', today)
    );
  }, [firestore, user, today]);

  const { data: todaysChildTasks, isLoading: areTodaysChildTasksLoading } = useCollection<ChildTask>(childTasksQuery);

  const handleToggleCompletion = (task: Task, isCompleted: boolean) => {
    if (!userProfile || !firestore || !todaysChildTasks) return;
    
    const userRef = doc(firestore, 'users', userProfile.id);
    const pointsHistoryRef = collection(firestore, 'users', userProfile.id, 'pointsHistory');
    const childTasksCollectionRef = collection(firestore, 'users', userProfile.id, 'childTasks');

    if (isCompleted) {
        // Task is being marked as complete
        const newChildTask = {
            taskId: task.id,
            childId: userProfile.id,
            date: today,
            status: 'completed' as const,
        };
        addDocumentNonBlocking(childTasksCollectionRef, newChildTask);

        const newTotalPoints = (userProfile.totalPoints || 0) + task.points;
        updateDocumentNonBlocking(userRef, { totalPoints: newTotalPoints });

        const historyEntry = {
            userId: userProfile.id,
            changeAmount: task.points,
            reason: `Completed: ${task.title}`,
            date: new Date().toISOString(),
            taskId: task.id,
        };
        addDocumentNonBlocking(pointsHistoryRef, historyEntry);

        toast({
            title: 'Great job!',
            description: `You've earned ${task.points} points for completing "${task.title}".`,
        });

    } else {
        // Task is being marked as incomplete
        const childTaskToDelete = todaysChildTasks.find(ct => ct.taskId === task.id);

        if (childTaskToDelete) {
            const childTaskRef = doc(firestore, 'users', userProfile.id, 'childTasks', childTaskToDelete.id);
            deleteDocumentNonBlocking(childTaskRef);

            const newTotalPoints = (userProfile.totalPoints || 0) - task.points;
            updateDocumentNonBlocking(userRef, { totalPoints: Math.max(0, newTotalPoints) });

            const historyEntry = {
                userId: userProfile.id,
                changeAmount: -task.points,
                reason: `Reversed: ${task.title}`,
                date: new Date().toISOString(),
                taskId: task.id,
            };
            addDocumentNonBlocking(pointsHistoryRef, historyEntry);
        }
    }
  };

  const dailyTasks = tasks?.filter((task) => task.type === 'daily' && task.isActive) || [];
  const weeklyTasks =
    tasks?.filter((task) => task.type === 'weekly' && task.isActive) || [];
  
  const currentPoints = userProfile?.totalPoints ?? 0;
  const progress = (currentPoints / pointsNeededForNextLevel) * 100;

  const isLoading = isUserLoading || isUserProfileLoading || areTasksLoading || areTodaysChildTasksLoading;

  if (isLoading || !userProfile) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-secondary">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">
          Getting your tasks ready...
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-secondary">
      <header className="container mx-auto flex items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Button variant="ghost" asChild>
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </Button>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 font-bold text-primary">
            <SparkleIcon className="h-6 w-6 text-yellow-400" />
            <span>{currentPoints} Points</span>
          </div>
          <Avatar className="h-12 w-12 border-2 border-primary">
            <AvatarImage src={userProfile.avatarUrl} alt={userProfile.displayName} />
            <AvatarFallback>{userProfile.displayName.charAt(0)}</AvatarFallback>
          </Avatar>
        </div>
      </header>

      <main className="container mx-auto flex-grow px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground md:text-5xl">
            Hi, <span className="text-primary">{userProfile.displayName}</span>!
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">
            Let's get some tasks done and earn rewards!
          </p>
        </div>

        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl">Your Progress</CardTitle>
            <CardDescription>
              You are {pointsNeededForNextLevel - currentPoints} points
              away from your next reward!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={progress} className="h-4 w-full" />
            <div className="flex items-center justify-between">
              <p className="mt-2 text-left text-sm text-muted-foreground">
                {currentPoints} / {pointsNeededForNextLevel} points
              </p>
              <CrownIcon className="h-8 w-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-8 md:grid-cols-2">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Daily Tasks</CardTitle>
              <CardDescription>Tasks to complete every day.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading && <p>Loading daily tasks...</p>}
              {!isLoading &&
                dailyTasks.map((task) => {
                  const isCompleted = todaysChildTasks?.some(ct => ct.taskId === task.id) ?? false;
                  return <TaskItem key={task.id} task={task} isCompleted={isCompleted} onToggleCompletion={handleToggleCompletion} />;
                })}
            </CardContent>
          </Card>
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Weekly Goals</CardTitle>
              <CardDescription>Bigger tasks for the week.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading && <p>Loading weekly tasks...</p>}
              {!isLoading &&
                weeklyTasks.map((task) => {
                    const isCompleted = todaysChildTasks?.some(ct => ct.taskId === task.id) ?? false;
                    return <TaskItem key={task.id} task={task} isCompleted={isCompleted} onToggleCompletion={handleToggleCompletion} />;
                })}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

function TaskItem({ task, isCompleted, onToggleCompletion }: { task: Task; isCompleted: boolean; onToggleCompletion: (task: Task, isCompleted: boolean) => void; }) {

  const handleToggle = () => {
    onToggleCompletion(task, !isCompleted);
  };

  return (
    <div className="flex items-center justify-between rounded-lg border-2 border-transparent bg-background p-4 transition-all duration-300 hover:border-primary">
      <div className="flex items-center gap-4">
        <button onClick={handleToggle} suppressHydrationWarning>
          {isCompleted ? (
            <CheckCircle className="h-8 w-8 text-green-500" />
          ) : (
            <Circle className="h-8 w-8 text-muted-foreground/50" />
          )}
        </button>
        <div>
          <p
            className={`text-lg font-semibold ${
              isCompleted ? 'text-muted-foreground line-through' : 'text-foreground'
            }`}
          >
            {task.title}
          </p>
          <p className="text-sm text-muted-foreground">{task.description}</p>
        </div>
      </div>
      <Badge
        variant={isCompleted ? 'default' : 'secondary'}
        className="px-3 py-1 text-lg"
      >
        <SparkleIcon className="mr-2 h-4 w-4 text-yellow-500" />
        {task.points}
      </Badge>
    </div>
  );
}
