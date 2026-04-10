import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { FAB, Card, List, Divider } from 'react-native-paper';
import { Ionicons } from 'react-native-vector-icons';
import { theme } from '../utils/theme';
import { Expense, ExpenseCategory } from '../types';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { expenseService } from '../features/expenses/services/expenseService';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'MainTabs'>;

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const isFocused = useIsFocused();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory | 'all'>('all');
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    loadExpenses();
  }, [isFocused]);

  useEffect(() => {
    calculateTotal();
  }, [expenses, selectedCategory]);

  const loadExpenses = async () => {
    if (!isFocused) {
      return;
    }

    try {
      const nextExpenses = await expenseService.getAllExpenses();
      setExpenses(nextExpenses);
    } catch (error) {
      console.error('Error loading expenses:', error);
      setExpenses([]);
    }
  };

  const calculateTotal = () => {
    const filteredExpenses = selectedCategory === 'all' 
      ? expenses 
      : expenses.filter(exp => exp.category === selectedCategory);
    
    const total = filteredExpenses.reduce((sum, exp) => sum + exp.amount, 0);
    setTotalAmount(total);
  };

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

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const categories: (ExpenseCategory | 'all')[] = [
    'all', 'food', 'transport', 'shopping', 'entertainment', 
    'health', 'education', 'bills', 'housing', 'travel', 'other'
  ];

  const filteredExpenses = selectedCategory === 'all' 
    ? expenses 
    : expenses.filter(exp => exp.category === selectedCategory);

  return (
    <View style={styles.container}>
      <ScrollView>
        {/* Summary Card */}
        <Card style={styles.summaryCard}>
          <Card.Content>
            <View style={styles.summaryHeader}>
              <Text style={styles.summaryTitle}>Tổng chi tiêu</Text>
              <Text style={styles.summaryAmount}>
                {formatCurrency(totalAmount, 'VND')}
              </Text>
            </View>
            <Text style={styles.summaryPeriod}>Tháng này</Text>
          </Card.Content>
        </Card>

        {/* Category Filter */}
        <View style={styles.categorySection}>
          <Text style={styles.sectionTitle}>Danh mục</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                onPress={() => setSelectedCategory(category)}
              >
                <View style={[
                  styles.categoryChip,
                  selectedCategory === category && styles.categoryChipSelected
                ]}>
                  {category !== 'all' && (
                    <Ionicons 
                      name={getCategoryIcon(category)} 
                      size={16} 
                      color={selectedCategory === category ? '#FFF' : getCategoryColor(category)} 
                      style={styles.categoryIcon}
                    />
                  )}
                  <Text style={[
                    styles.categoryText,
                    selectedCategory === category && styles.categoryTextSelected
                  ]}>
                    {category === 'all' ? 'Tất cả' : 
                     category === 'food' ? 'Ăn uống' :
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
        </View>

        {/* Expense List */}
        <View style={styles.expenseSection}>
          <Text style={styles.sectionTitle}>Giao dịch gần đây</Text>
          {filteredExpenses.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={64} color={theme.colors.textSecondary} />
              <Text style={styles.emptyStateText}>Không có chi tiêu</Text>
              <Text style={styles.emptyStateSubtext}>
                Thêm chi tiêu đầu tiên của bạn
              </Text>
            </View>
          ) : (
            <Card style={styles.expenseListCard}>
              {filteredExpenses.map((expense, index) => (
                  <TouchableOpacity
                    key={expense.id}
                    onPress={() => navigation.navigate('ExpenseDetail', { expenseId: expense.id })}
                  >
                    <List.Item
                      title={expense.description}
                      description={`${new Date(expense.date).toLocaleDateString('vi-VN')} • ${expense.paymentMethod === 'credit_card' ? 'Thẻ tín dụng' : 
                        expense.paymentMethod === 'debit_card' ? 'Thẻ ghi nợ' :
                        expense.paymentMethod === 'digital_wallet' ? 'Ví điện tử' :
                        expense.paymentMethod === 'bank_transfer' ? 'Chuyển khoản' : 'Tiền mặt'}`}
                      left={props => (
                        <View style={[
                          styles.categoryIconContainer,
                          { backgroundColor: `${getCategoryColor(expense.category)}20` }
                        ]}>
                          <Ionicons 
                            name={getCategoryIcon(expense.category)} 
                            size={20} 
                            color={getCategoryColor(expense.category)} 
                          />
                        </View>
                      )}
                      right={props => (
                        <Text style={styles.expenseAmount}>
                          {formatCurrency(expense.amount, expense.currency)}
                        </Text>
                      )}
                    />
                  {index < filteredExpenses.length - 1 && <Divider />}
                  </TouchableOpacity>
              ))}
            </Card>
          )}
        </View>
      </ScrollView>

      <FAB
        style={styles.fab}
        icon="plus"
        onPress={() => navigation.navigate('AddExpense')}
        color={theme.colors.surface}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  summaryCard: {
    margin: theme.spacing.md,
    backgroundColor: theme.colors.primary,
  },
  summaryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xs,
  },
  summaryTitle: {
    fontSize: 16,
    color: theme.colors.surface,
    fontWeight: '500',
  },
  summaryAmount: {
    fontSize: 24,
    color: theme.colors.surface,
    fontWeight: 'bold',
  },
  summaryPeriod: {
    fontSize: 14,
    color: `${theme.colors.surface}CC`,
  },
  categorySection: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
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
  expenseSection: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.xl,
  },
  expenseListCard: {
    backgroundColor: theme.colors.surface,
  },
  categoryIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.sm,
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
  },
  emptyState: {
    padding: theme.spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    margin: theme.spacing.lg,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.primary,
  },
});
