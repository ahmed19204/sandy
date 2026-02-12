export type Task = {
  id: string;
  title: string;
  description: string;
  points: number;
  penaltyPoints: number;
  type: 'daily' | 'weekly';
  isActive: boolean;
};

export type DailyTask = {
  id: string;
  taskId: string;
  date: string; // YYYY-MM-DD
  status: 'pending' | 'completed' | 'approved' | 'rejected';
  task: Task;
};

export type User = {
  id: string;
  displayName: string;
  role: 'admin' | 'child';
  totalPoints: number;
  avatarUrl?: string;
};

export type PointsHistory = {
  id: string;
  userId: string;
  changeAmount: number;
  reason: string;
  date: string; // ISO 8601
  taskId?: string;
};

export type GameStats = {
  totalTasksCompleted: number;
  totalTasksFailed: number;
  averageMiniGameScore: number;
  lastMiniGameOutcome: 'win' | 'loss';
  currentDifficulty: 'easy' | 'medium' | 'hard';
};
