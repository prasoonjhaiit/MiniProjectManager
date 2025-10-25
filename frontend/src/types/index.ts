// Auth Types
export interface User {
  id: number;
  name: string;
  email: string;
}

export interface AuthResponse {
  id: number;
  name: string;
  email: string;
  token: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  name: string;
  email: string;
  password: string;
}

// Project Types
export interface Project {
  id: number;
  title: string;
  description?: string;
  createdAt: string;
  taskCount: number;
  completedTaskCount: number;
}

export interface CreateProjectDto {
  title: string;
  description?: string;
}

// Task Types
export interface Task {
  id: number;
  title: string;
  dueDate?: string;
  isCompleted: boolean;
  createdAt: string;
  projectId: number;
}

export interface CreateTaskDto {
  title: string;
  dueDate?: string;
}

export interface UpdateTaskDto {
  title?: string;
  dueDate?: string;
  isCompleted?: boolean;
}

// ============ SCHEDULE TYPES (NEW) ============
export interface ScheduleRequest {
  startDate: string;
  endDate: string;
  dailyWorkHours: number;
  workingDays: string[];
}

export interface ScheduledTask {
  taskId: number;
  title: string;
  scheduledDate: string;
  estimatedHours: number;
}

export interface ScheduleResponse {
  scheduledTasks: ScheduledTask[];
  message: string;
}