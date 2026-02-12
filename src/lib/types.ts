export type Task = {
  id: string;
  title: string;
  description: string;
  points: number;
  penaltyPoints: number;
  type: 'daily' | 'weekly';
  isActive: boolean;
};

export type ChildTask = {
  id: string;
  taskId: string;
  childId: string;
  date: string; // YYYY-MM-DD
  status: 'completed';
};

export type User = {
  id: string;
  displayName: string;
  email: string;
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
