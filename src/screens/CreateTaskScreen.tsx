import React from 'react';
import { Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/AppNavigator';
import { StackNavigationProp } from '@react-navigation/stack';

type CreateTaskScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CreateTask'>;
import { TaskFormData } from '../types';
import { taskService } from '../utils/taskService';
import { TaskForm } from '../components/TaskForm';

export const CreateTaskScreen: React.FC = () => {
  const navigation = useNavigation<CreateTaskScreenNavigationProp>();

  const handleSubmit = async (data: TaskFormData) => {
    try {
      await taskService.createTask(data);
      Alert.alert(
        'Thành công',
        'Đã tạo công việc mới',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error) {
      console.error('Failed to create task:', error);
      Alert.alert('Lỗi', 'Không thể tạo công việc');
    }
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  return (
    <TaskForm
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      submitButtonText="Tạo công việc"
    />
  );
};