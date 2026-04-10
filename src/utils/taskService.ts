import AsyncStorage from '@react-native-async-storage/async-storage';
import { Task, TaskFormData } from '../types';

const TASKS_STORAGE_KEY = '@tasks';

export class TaskService {
  private static instance: TaskService;
  private tasks: Task[] = [];

  private constructor() {}

  static getInstance(): TaskService {
    if (!TaskService.instance) {
      TaskService.instance = new TaskService();
    }
    return TaskService.instance;
  }

  async initialize(): Promise<void> {
    await this.loadTasks();
  }

  private async loadTasks(): Promise<void> {
    try {
      const storedTasks = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
      if (storedTasks) {
        this.tasks = JSON.parse(storedTasks, (key, value) => {
          if (key === 'createdAt' || key === 'updatedAt') {
            return new Date(value);
          }
          return value;
        });
      } else {
        this.tasks = this.generateSampleTasks();
        await this.saveTasks();
      }
    } catch (error) {
      console.error('Failed to load tasks:', error);
      this.tasks = this.generateSampleTasks();
    }
  }

  private async saveTasks(): Promise<void> {
    try {
      await AsyncStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(this.tasks));
    } catch (error) {
      console.error('Failed to save tasks:', error);
    }
  }

  private generateSampleTasks(): Task[] {
    return [
      {
        id: '1',
        title: 'Design Home Screen',
        description: 'Create beautiful home screen with modern UI',
        completed: true,
        priority: 'high',
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-20'),
      },
      {
        id: '2',
        title: 'Implement Task CRUD',
        description: 'Create task creation, reading, updating, and deletion features',
        completed: false,
        priority: 'high',
        createdAt: new Date('2024-01-18'),
        updatedAt: new Date('2024-01-18'),
      },
      {
        id: '3',
        title: 'Add Dark Mode',
        description: 'Implement dark mode theme switching',
        completed: false,
        priority: 'medium',
        createdAt: new Date('2024-01-20'),
        updatedAt: new Date('2024-01-20'),
      },
      {
        id: '4',
        title: 'Write Documentation',
        description: 'Document all components and features',
        completed: false,
        priority: 'low',
        createdAt: new Date('2024-01-22'),
        updatedAt: new Date('2024-01-22'),
      },
    ];
  }

  async getAllTasks(): Promise<Task[]> {
    return [...this.tasks].sort((a, b) => 
      b.createdAt.getTime() - a.createdAt.getTime()
    );
  }

  async getTask(id: string): Promise<Task | undefined> {
    return this.tasks.find(task => task.id === id);
  }

  async createTask(data: TaskFormData): Promise<Task> {
    const newTask: Task = {
      ...data,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.tasks.push(newTask);
    await this.saveTasks();
    return newTask;
  }

  async updateTask(id: string, data: Partial<TaskFormData>): Promise<Task | undefined> {
    const index = this.tasks.findIndex(task => task.id === id);
    
    if (index === -1) return undefined;

    this.tasks[index] = {
      ...this.tasks[index],
      ...data,
      updatedAt: new Date(),
    };

    await this.saveTasks();
    return this.tasks[index];
  }

  async deleteTask(id: string): Promise<boolean> {
    const initialLength = this.tasks.length;
    this.tasks = this.tasks.filter(task => task.id !== id);
    
    if (this.tasks.length !== initialLength) {
      await this.saveTasks();
      return true;
    }
    
    return false;
  }

  async toggleTaskCompletion(id: string): Promise<Task | undefined> {
    const task = await this.getTask(id);
    if (!task) return undefined;

    return this.updateTask(id, { completed: !task.completed });
  }

  async searchTasks(query: string): Promise<Task[]> {
    const lowerQuery = query.toLowerCase();
    return this.tasks.filter(task =>
      task.title.toLowerCase().includes(lowerQuery) ||
      task.description.toLowerCase().includes(lowerQuery)
    );
  }

  async getTasksByPriority(priority: Task['priority']): Promise<Task[]> {
    return this.tasks.filter(task => task.priority === priority);
  }

  async getCompletedTasks(): Promise<Task[]> {
    return this.tasks.filter(task => task.completed);
  }

  async getPendingTasks(): Promise<Task[]> {
    return this.tasks.filter(task => !task.completed);
  }

  async clearAllTasks(): Promise<void> {
    this.tasks = [];
    await this.saveTasks();
  }
}

export const taskService = TaskService.getInstance();