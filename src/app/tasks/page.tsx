'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Circle } from 'lucide-react';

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
import { placeholderImages } from '@/lib/placeholder-images';
import type { Task } from '@/lib/types';
import { CrownIcon, SparkleIcon } from '@/components/icons';

const mockTasks: Task[] = [
    { id: '1', title: 'Make Your Bed', description: 'Make your bed neatly every morning.', points: 10, penaltyPoints: 5, type: 'daily', isActive: true },
    { id: '2', title: 'Brush Your Teeth', description: 'Brush your teeth in the morning and before bed.', points: 10, penaltyPoints: 5, type: 'daily', isActive: true },
    { id: '3', title: 'Tidy Up Your Toys', description: 'Put all your toys back in their boxes.', points: 20, penaltyPoints: 10, type: 'weekly', isActive: true },
    { id: '4', title: 'Help with Dinner', description: 'Help set the table for dinner.', points: 15, penaltyPoints: 0, type: 'daily', isActive: true },
    { id: '5', title: 'Read a Book', description: 'Read for 20 minutes.', points: 25, penaltyPoints: 0, type: 'daily', isActive: false },
];

const mockUser = {
    name: 'Sandy',
    totalPoints: 125,
    avatarUrl: placeholderImages.find(img => img.id === 'sandy-avatar')?.imageUrl,
};

const pointsNeededForNextLevel = 200;

export default function TasksPage() {
    const dailyTasks = mockTasks.filter(task => task.type === 'daily' && task.isActive);
    const weeklyTasks = mockTasks.filter(task => task.type === 'weekly' && task.isActive);
    const progress = (mockUser.totalPoints / pointsNeededForNextLevel) * 100;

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
                            {dailyTasks.map(task => (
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
                            {weeklyTasks.map(task => (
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
    const [isCompleted, setIsCompleted] = useState<boolean | null>(null);

    useEffect(() => {
        setIsCompleted(Math.random() > 0.5);
    }, []);

    if (isCompleted === null) {
        return (
            <div className="flex items-center justify-between p-4 rounded-lg bg-background border animate-pulse">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-muted-foreground/20"></div>
                    <div>
                        <div className="h-5 w-32 bg-muted-foreground/20 rounded-md"></div>
                        <div className="h-4 w-48 bg-muted-foreground/20 rounded-md mt-2"></div>
                    </div>
                </div>
                <div className="h-8 w-16 bg-muted-foreground/20 rounded-full"></div>
            </div>
        )
    }

    return (
        <div className="flex items-center justify-between p-4 rounded-lg bg-background border-2 border-transparent hover:border-primary transition-all duration-300">
            <div className="flex items-center gap-4">
                <button>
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