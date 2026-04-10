import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Card, Button, TextInput, Switch, Divider } from 'react-native-paper';
import { Ionicons } from 'react-native-vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { theme } from '../utils/theme';
import { ExpenseCategory, PaymentMethod, ExpenseFormData } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';
import { expenseService } from '../features/expenses/services/expenseService';

type AddExpenseScreenNavigationProp = StackNavigationProp<RootStackParamList, 'AddExpense'>;

export const AddExpenseScreen: React.FC = () => {
  const navigation = useNavigation<AddExpenseScreenNavigationProp>();
  
  const [formData, setFormData] = useState<ExpenseFormData>({
    amount: 0,
    currency: 'VND',
    category: 'food',
    description: '',
    date: new Date(),
    paymentMethod: 'cash',
    tags: [],
  });

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [loading, setLoading] = useState(false);

  const categories: ExpenseCategory[] = [
    'food', 'transport', 'shopping', 'entertainment', 
    'health', 'education', 'bills', 'housing', 'travel', 'other'
  ];

  const paymentMethods: PaymentMethod[] = [
    'cash', 'credit_card', 'debit_card', 'bank_transfer', 'digital_wallet', 'other'
  ];

  const getCategoryIcon = (category: ExpenseCategory) => {
    switch (category) {
      case 'food': return 'restaurant';
      case 'transport': return 'car';
      case 'shopping': return 'cart';
      case 'entertainment': return 'film';
      case 'health': return 'medkit';
      case 'education': return 'school';
      case 'bills': return 'receipt';
      case 'housing': return 'home';
      case 'travel': return 'airplane';
      default: return 'cash';
    }
  };

  const getCategoryColor = (category: ExpenseCategory) => {
    switch (category) {
      case 'food': return '#FF6B6B';
      case 'transport': return '#4ECDC4';
      case 'shopping': return '#FFD166';
      case 'entertainment': return '#06D6A0';
      case 'health': return '#EF476F';
      case 'education': return '#118AB2';
      case 'bills': return '#073B4C';
      case 'housing': return '#7209B7';
      case 'travel': return '#3A86FF';
      default: return '#8B8C89';
    }
  };

  const handleInputChange = (field: keyof ExpenseFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      handleInputChange('date', selectedDate);
    }
  };

  const handleSave = async () => {
    if (!formData.amount || formData.amount <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số tiền hợp lệ.');
      return;
    }

    if (!formData.description?.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập mô tả.');
      return;
    }

    setLoading(true);
    try {
      await expenseService.createExpense(formData);
      Alert.alert('Thành công', 'Đã thêm chi tiêu mới.');
      navigation.goBack();
    } catch (error) {
      console.error('Error saving expense:', error);
      Alert.alert('Lỗi', 'Không thể lưu chi tiêu. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('vi-VN');
  };

  return (
    <ScrollView style={styles.container}>
      {/* Basic Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Thông tin cơ bản</Text>

          <TextInput
            label="Số tiền *"
            value={formData.amount?.toString() || ''}
            onChangeText={(text) => handleInputChange('amount', parseFloat(text) || 0)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            left={<TextInput.Icon icon="cash" />}
            right={<TextInput.Affix text="VND" />}
          />

          <TextInput
            label="Mô tả *"
            value={formData.description || ''}
            onChangeText={(text) => handleInputChange('description', text)}
            style={styles.input}
            mode="outlined"
            multiline
            numberOfLines={2}
          />

          {/* Date Picker */}
          <TouchableOpacity onPress={() => setShowDatePicker(true)}>
            <View pointerEvents="none">
              <TextInput
                label="Ngày *"
                value={formatDate(formData.date)}
                style={styles.input}
                mode="outlined"
                left={<TextInput.Icon icon="calendar" />}
                editable={false}
              />
            </View>
          </TouchableOpacity>

          {showDatePicker && (
            <DateTimePicker
              value={formData.date}
              mode="date"
              display="default"
              onChange={handleDateChange}
            />
          )}
        </Card.Content>
      </Card>

      {/* Category Selection */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Danh mục</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                onPress={() => handleInputChange('category', category)}
              >
                <View style={[
                  styles.categoryChip,
                  formData.category === category && styles.categoryChipSelected
                ]}>
                  <Ionicons 
                    name={getCategoryIcon(category)} 
                    size={20} 
                    color={formData.category === category ? '#FFF' : getCategoryColor(category)} 
                    style={styles.categoryIcon}
                  />
                  <Text style={[
                    styles.categoryText,
                    formData.category === category && styles.categoryTextSelected
                  ]}>
                    {category === 'food' ? 'Ăn uống' :
                     category === 'transport' ? 'Di chuyển' :
                     category === 'shopping' ? 'Mua sắm' :
                     category === 'entertainment' ? 'Giải trí' :
                     category === 'health' ? 'Sức khỏe' :
                     category === 'education' ? 'Giáo dục' :
                     category === 'bills' ? 'Hóa đơn' :
                     category === 'housing' ? 'Nhà ở' :
                     category === 'travel' ? 'Du lịch' : 'Khác'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Card.Content>
      </Card>

      {/* Payment Method */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Phương thức thanh toán</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {paymentMethods.map((method) => (
              <TouchableOpacity
                key={method}
                onPress={() => handleInputChange('paymentMethod', method)}
              >
                <View style={[
                  styles.categoryChip,
                  formData.paymentMethod === method && styles.categoryChipSelected
                ]}>
                  <Text style={[
                    styles.categoryText,
                    formData.paymentMethod === method && styles.categoryTextSelected
                  ]}>
                    {method === 'cash' ? 'Tiền mặt' :
                     method === 'credit_card' ? 'Thẻ tín dụng' :
                     method === 'debit_card' ? 'Thẻ ghi nợ' :
                     method === 'bank_transfer' ? 'Chuyển khoản' :
                     method === 'digital_wallet' ? 'Ví điện tử' : 'Khác'}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Card.Content>
      </Card>

      {/* Additional Information */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Thông tin bổ sung</Text>

          <TextInput
            label="Tags (cách nhau bằng dấu phẩy)"
            value={formData.tags?.join(', ') || ''}
            onChangeText={(text) => handleInputChange('tags', text.split(',').map(tag => tag.trim()).filter(tag => tag))}
            style={styles.input}
            mode="outlined"
            placeholder="ví dụ: dinner, restaurant, family"
          />

          <TextInput
            label="Ghi chú"
            value={formData.description || ''}
            onChangeText={(text) => handleInputChange('description', text)}
            style={styles.input}
            mode="outlined"
            multiline
            numberOfLines={3}
          />
        </Card.Content>
      </Card>

      {/* Summary */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Tóm tắt</Text>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Số tiền:</Text>
            <Text style={styles.summaryValue}>
              {formatCurrency(formData.amount)}
            </Text>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Danh mục:</Text>
            <View style={styles.categorySummary}>
              <Ionicons 
                name={getCategoryIcon(formData.category)} 
                size={16} 
                color={getCategoryColor(formData.category)} 
              />
              <Text style={styles.summaryValue}>
                {formData.category === 'food' ? 'Ăn uống' :
                 formData.category === 'transport' ? 'Di chuyển' :
                 formData.category === 'shopping' ? 'Mua sắm' :
                 formData.category === 'entertainment' ? 'Giải trí' :
                 formData.category === 'health' ? 'Sức khỏe' :
                 formData.category === 'education' ? 'Giáo dục' :
                 formData.category === 'bills' ? 'Hóa đơn' :
                 formData.category === 'housing' ? 'Nhà ở' :
                 formData.category === 'travel' ? 'Du lịch' : 'Khác'}
              </Text>
            </View>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Ngày:</Text>
            <Text style={styles.summaryValue}>{formatDate(formData.date)}</Text>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Thanh toán:</Text>
            <Text style={styles.summaryValue}>
              {formData.paymentMethod === 'cash' ? 'Tiền mặt' :
               formData.paymentMethod === 'credit_card' ? 'Thẻ tín dụng' :
               formData.paymentMethod === 'debit_card' ? 'Thẻ ghi nợ' :
               formData.paymentMethod === 'bank_transfer' ? 'Chuyển khoản' :
               formData.paymentMethod === 'digital_wallet' ? 'Ví điện tử' : 'Khác'}
            </Text>
          </View>
        </Card.Content>
      </Card>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <Button
          mode="outlined"
          onPress={() => navigation.goBack()}
          style={styles.actionButton}
          disabled={loading}
        >
          Hủy
        </Button>
        <Button
          mode="contained"
          onPress={handleSave}
          style={styles.actionButton}
          loading={loading}
          disabled={loading}
          icon="content-save"
        >
          Lưu chi tiêu
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  card: {
    margin: theme.spacing.md,
    marginBottom: theme.spacing.sm,
    backgroundColor: theme.colors.surface,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  input: {
    marginBottom: theme.spacing.md,
  },
  categoryScroll: {
    flexDirection: 'row',
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    marginRight: theme.spacing.sm,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  categoryChipSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  categoryIcon: {
    marginRight: theme.spacing.xs,
  },
  categoryText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  categoryTextSelected: {
    color: theme.colors.surface,
    fontWeight: '500',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  summaryLabel: {
    fontSize: 14,
    color: theme.colors.textSecondary,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  categorySummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  divider: {
    marginVertical: theme.spacing.xs,
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.xl,
  },
  actionButton: {
    flex: 1,
  },
});
