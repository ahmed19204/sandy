'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Circle, Loader2 } from 'lucide-react';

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
import { mockUser } from '@/lib/mock-data';
import type { Task } from '@/lib/types';
import { CrownIcon, SparkleIcon } from '@/components/icons';
import { useAuth, useCollection, useFirestore, useMemoFirebase, useUser, initiateAnonymousSignIn } from '@/firebase';
import { collection } from 'firebase/firestore';

const pointsNeededForNextLevel = 200;

export default function TasksPage() {
    const firestore = useFirestore();
    const auth = useAuth();
    const { user, isUserLoading } = useUser();

    useEffect(() => {
        if (!isUserLoading && !user) {
            initiateAnonymousSignIn(auth);
        }
    }, [isUserLoading, user, auth]);

    const tasksCollection = useMemoFirebase(() => {
        if (!user) return null;
        return collection(firestore, 'tasks')
    }, [firestore, user]);
    const { data: tasks, isLoading } = useCollection<Task>(tasksCollection);
    
    const dailyTasks = tasks?.filter(task => task.type === 'daily' && task.isActive) || [];
    const weeklyTasks = tasks?.filter(task => task.type === 'weekly' && task.isActive) || [];
    const progress = (mockUser.totalPoints / pointsNeededForNextLevel) * 100;

    if (isUserLoading || !user) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-secondary">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Getting your tasks ready...</p>
            </div>
        )
    }

    return (
        <div className="flex flex-col min-h-screen bg-secondary">
             <header className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
                <Button variant="ghost" asChild>
                    <Link href="/" className="flex items-center gap-2 text-foreground font-bold">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Home
                    </Link>
                </Button>
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 font-bold text-primary">
                        <SparkleIcon className="w-6 h-6 text-yellow-400" />
                        <span>{mockUser.totalPoints} Points</span>
                    </div>
                     <Avatar className="h-12 w-12 border-2 border-primary">
                        <AvatarImage src={mockUser.avatarUrl} alt="Sandy" />
                        <AvatarFallback>S</AvatarFallback>
                    </Avatar>
                </div>
            </header>

            <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-extrabold text-foreground tracking-tight">
                        Hi, <span className="text-primary">{mockUser.name}</span>!
                    </h1>
                    <p className="text-lg text-muted-foreground mt-2">Let's get some tasks done and earn rewards!</p>
                </div>
                
                <Card className="mb-8 shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-xl">Your Progress</CardTitle>
                        <CardDescription>You are {pointsNeededForNextLevel - mockUser.totalPoints} points away from your next reward!</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Progress value={progress} className="w-full h-4" />
                        <div className="flex justify-between items-center">
                            <p className="text-left text-sm text-muted-foreground mt-2">{mockUser.totalPoints} / {pointsNeededForNextLevel} points</p>
                            <CrownIcon className="w-8 h-8 text-yellow-400" />
                        </div>
                    </CardContent>
                </Card>

                <div className="grid md:grid-cols-2 gap-8">
                    <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle>Daily Tasks</CardTitle>
                            <CardDescription>Tasks to complete every day.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {isLoading && <p>Loading daily tasks...</p>}
                            {!isLoading && dailyTasks.map(task => (
                                <TaskItem key={task.id} task={task} />
                            ))}
                        </CardContent>
                    </Card>
                    <Card className="shadow-lg">
                        <CardHeader>
                            <CardTitle>Weekly Goals</CardTitle>
                            <CardDescription>Bigger tasks for the week.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                             {isLoading && <p>Loading weekly tasks...</p>}
                            {!isLoading && weeklyTasks.map(task => (
                                <TaskItem key={task.id} task={task} />
                            ))}
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
}

function TaskItem({ task }: { task: Task }) {
    const [isCompleted, setIsCompleted] = useState(false);

    const toggleCompletion = () => {
        setIsCompleted(!isCompleted);
    };

    return (
        <div className="flex items-center justify-between p-4 rounded-lg bg-background border-2 border-transparent hover:border-primary transition-all duration-300">
            <div className="flex items-center gap-4">
                <button onClick={toggleCompletion} suppressHydrationWarning>
                    {isCompleted ? <CheckCircle className="w-8 h-8 text-green-500" /> : <Circle className="w-8 h-8 text-muted-foreground/50" />}
                </button>
                <div>
                    <p className={`font-semibold text-lg ${isCompleted ? 'line-through text-muted-foreground' : 'text-foreground'}`}>{task.title}</p>
                    <p className="text-sm text-muted-foreground">{task.description}</p>
                </div>
            </div>
            <Badge variant={isCompleted ? "default" : "secondary"} className="text-lg py-1 px-3">
                <SparkleIcon className="w-4 h-4 mr-2 text-yellow-500" />
                {task.points}
            </Badge>
        </div>
    );
}
