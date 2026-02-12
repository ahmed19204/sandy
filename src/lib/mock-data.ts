import type { Task } from '@/lib/types';
import { placeholderImages } from '@/lib/placeholder-images';

export const mockTasks: Task[] = [
    { id: '1', title: 'Make Your Bed', description: 'Make your bed neatly every morning.', points: 10, penaltyPoints: 5, type: 'daily', isActive: true },
    { id: '2', title: 'Brush Your Teeth', description: 'Brush your teeth in the morning and before bed.', points: 10, penaltyPoints: 5, type: 'daily', isActive: true },
    { id: '3', title: 'Tidy Up Your Toys', description: 'Put all your toys back in their boxes.', points: 20, penaltyPoints: 10, type: 'weekly', isActive: true },
    { id: '4', title: 'Help with Dinner', description: 'Help set the table for dinner.', points: 15, penaltyPoints: 0, type: 'daily', isActive: true },
    { id: '5', title: 'Read a Book', description: 'Read for 20 minutes.', points: 25, penaltyPoints: 0, type: 'daily', isActive: false },
];

export const mockUser = {
    name: 'Sandy',
    totalPoints: 125,
    avatarUrl: placeholderImages.find(img => img.id === 'sandy-avatar')?.imageUrl,
};
