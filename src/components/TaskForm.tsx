import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { TaskFormData } from '../types';
import { theme } from '../utils/theme';
import { Button } from './Button';
import { RadioButton } from 'react-native-paper';

interface TaskFormProps {
  initialData?: Partial<TaskFormData>;
  onSubmit: (data: TaskFormData) => void;
  onCancel: () => void;
  submitButtonText?: string;
}

export const TaskForm: React.FC<TaskFormProps> = ({
  initialData = {},
  onSubmit,
  onCancel,
  submitButtonText = 'Lưu',
}) => {
  const [formData, setFormData] = useState<Partial<TaskFormData>>({
    title: '',
    description: '',
    priority: 'medium',
    completed: false,
    ...initialData,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.title?.trim()) {
      newErrors.title = 'Tiêu đề không được để trống';
    }

    if (formData.title && formData.title.length > 100) {
      newErrors.title = 'Tiêu đề không được quá 100 ký tự';
    }

    if (formData.description && formData.description.length > 500) {
      newErrors.description = 'Mô tả không được quá 500 ký tự';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      onSubmit(formData as TaskFormData);
    }
  };

  const handleChange = (field: keyof TaskFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Tiêu đề *</Text>
            <TextInput
              style={[
                styles.input,
                errors.title && styles.inputError,
              ]}
              value={formData.title}
              onChangeText={value => handleChange('title', value)}
              placeholder="Nhập tiêu đề công việc"
              placeholderTextColor={theme.colors.textSecondary}
              maxLength={100}
            />
            {errors.title && (
              <Text style={styles.errorText}>{errors.title}</Text>
            )}
            <Text style={styles.charCount}>
              {formData.title?.length || 0}/100
            </Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Mô tả</Text>
            <TextInput
              style={[
                styles.textArea,
                errors.description && styles.inputError,
              ]}
              value={formData.description}
              onChangeText={value => handleChange('description', value)}
              placeholder="Nhập mô tả chi tiết"
              placeholderTextColor={theme.colors.textSecondary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={500}
            />
            {errors.description && (
              <Text style={styles.errorText}>{errors.description}</Text>
            )}
            <Text style={styles.charCount}>
              {formData.description?.length || 0}/500
            </Text>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Độ ưu tiên</Text>
            <View style={styles.radioGroup}>
              <RadioButton.Group
                onValueChange={value => handleChange('priority', value)}
                value={formData.priority || 'medium'}
              >
                <View style={styles.radioOption}>
                  <RadioButton.Android
                    value="low"
                    color={theme.colors.success}
                  />
                  <Text style={styles.radioLabel}>Thấp</Text>
                </View>
                <View style={styles.radioOption}>
                  <RadioButton.Android
                    value="medium"
                    color={theme.colors.warning}
                  />
                  <Text style={styles.radioLabel}>Trung bình</Text>
                </View>
                <View style={styles.radioOption}>
                  <RadioButton.Android
                    value="high"
                    color={theme.colors.error}
                  />
                  <Text style={styles.radioLabel}>Cao</Text>
                </View>
              </RadioButton.Group>
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Trạng thái</Text>
            <View style={styles.checkboxContainer}>
              <RadioButton.Android
                value={formData.completed ? 'completed' : 'pending'}
                status={formData.completed ? 'checked' : 'unchecked'}
                onPress={() => handleChange('completed', !formData.completed)}
                color={theme.colors.primary}
              />
              <Text style={styles.checkboxLabel}>
                Đã hoàn thành
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Hủy"
          variant="outline"
          onPress={onCancel}
          style={styles.cancelButton}
        />
        <Button
          title={submitButtonText}
          onPress={handleSubmit}
          style={styles.submitButton}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: theme.spacing.md,
  },
  form: {
    gap: theme.spacing.lg,
  },
  field: {
    gap: theme.spacing.xs,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    fontSize: 16,
    color: theme.colors.text,
  },
  textArea: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
    fontSize: 16,
    color: theme.colors.text,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: theme.colors.error,
  },
  errorText: {
    fontSize: 12,
    color: theme.colors.error,
    marginTop: 2,
  },
  charCount: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    textAlign: 'right',
    marginTop: 2,
  },
  radioGroup: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
  },
  radioOption: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: theme.spacing.xs,
  },
  radioLabel: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.sm,
  },
  checkboxLabel: {
    fontSize: 16,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  footer: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    backgroundColor: theme.colors.surface,
    gap: theme.spacing.sm,
  },
  cancelButton: {
    flex: 1,
  },
  submitButton: {
    flex: 1,
  },
});