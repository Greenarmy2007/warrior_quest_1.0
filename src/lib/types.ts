export type Frequency = 'daily' | 'weekly' | 'custom';

export type Category = 'Health' | 'Productivity' | 'Finance' | 'Mindfulness' | 'Fitness' | 'Learning' | 'Other';

export interface Habit {
    id: string;
    title: string;
    description?: string;
    category: Category;
    frequency: Frequency;
    targetDays: number[]; // 0-6 for weekly days, or generic
    color: string;
    icon: string; // Lucide icon name
    streak: number;
    completedDates: string[]; // ISO date strings YYYY-MM-DD
    archived: boolean;
    createdAt: string;
    type?: 'essential' | 'bonus';
}

export interface Goal {
    id: string;
    title: string;
    description: string;
    deadline: string; // ISO date string YYYY-MM-DD
    category: Category;
    createdAt: string;
}

export interface UserSettings {
    name: string;
    theme: 'dark' | 'light';
}
