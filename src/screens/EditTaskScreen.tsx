import React, { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { StackNavigationProp } from '@react-navigation/stack';

type EditTaskScreenNavigationProp = StackNavigationProp<RootStackParamList, 'EditTask'>;
import { Task, TaskFormData } from '../types';
import { taskService } from '../utils/taskService';
import { TaskForm } from '../components/TaskForm';

type EditTaskScreenRouteProp = RouteProp<RootStackParamList, 'EditTask'>;

export const EditTaskScreen: React.FC = () => {
  const navigation = useNavigation<EditTaskScreenNavigationProp>();
  const route = useRoute<EditTaskScreenRouteProp>();
  const { taskId } = route.params;

  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTask();
  }, [taskId]);

  const loadTask = async () => {
    try {
      const taskData = await taskService.getTask(taskId);
      setTask(taskData || null);
    } catch (error) {
      console.error('Failed to load task:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin công việc');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: TaskFormData) => {
    if (!task) return;

    try {
      await taskService.updateTask(task.id, data);
      Alert.alert(
        'Thành công',
        'Đã cập nhật công việc',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Failed to update task:', error);
      Alert.alert('Lỗi', 'Không thể cập nhật công việc');
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  if (loading) {
    return null;
  }

  if (!task) {
    return null;
  }

  const initialData: Partial<TaskFormData> = {
    title: task.title,
    description: task.description,
    priority: task.priority,
    completed: task.completed,
  };

  return (
    <TaskForm
      initialData={initialData}
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      submitButtonText="Cập nhật"
    />
  );
};