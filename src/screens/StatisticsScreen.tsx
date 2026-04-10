import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Text,
  Dimensions,
} from 'react-native';
import { Card, SegmentedButtons, Chip } from 'react-native-paper';
import { Calendar, CalendarList, Agenda } from 'react-native-calendars';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';
import { Ionicons } from 'react-native-vector-icons';
import { useIsFocused } from '@react-navigation/native';
import { theme } from '../utils/theme';
import { Expense, ExpenseCategory } from '../types';
import { expenseService } from '../features/expenses/services/expenseService';

const { width } = Dimensions.get('window');

export const StatisticsScreen: React.FC = () => {
  const isFocused = useIsFocused();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [markedDates, setMarkedDates] = useState({});

  useEffect(() => {
    loadExpenses();
  }, [isFocused]);

  useEffect(() => {
    generateMarkedDates();
  }, [expenses]);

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

  const generateMarkedDates = () => {
    const marked: any = {};
    
    expenses.forEach(expense => {
      const dateStr = expense.date.toISOString().split('T')[0];
      if (!marked[dateStr]) {
        marked[dateStr] = {
          marked: true,
          dotColor: getCategoryColor(expense.category),
          selected: dateStr === selectedDate,
          selectedColor: theme.colors.primary,
        };
      }
    });

    if (selectedDate && !marked[selectedDate]) {
      marked[selectedDate] = {
        selected: true,
        selectedColor: theme.colors.primary,
      };
    }

    setMarkedDates(marked);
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  const calculateCategoryTotals = () => {
    const totals: Record<ExpenseCategory, number> = {
      food: 0,
      transport: 0,
      shopping: 0,
      entertainment: 0,
      health: 0,
      education: 0,
      bills: 0,
      housing: 0,
      travel: 0,
      other: 0,
    };

    expenses.forEach(expense => {
      totals[expense.category] += expense.amount;
    });

    return totals;
  };

  const getChartData = () => {
    const totals = calculateCategoryTotals();
    const categories = Object.keys(totals) as ExpenseCategory[];
    
    return {
      labels: categories.map(cat => 
        cat === 'food' ? 'Ăn uống' :
        cat === 'transport' ? 'Di chuyển' :
        cat === 'shopping' ? 'Mua sắm' :
        cat === 'entertainment' ? 'Giải trí' :
        cat === 'health' ? 'Sức khỏe' :
        cat === 'education' ? 'Giáo dục' :
        cat === 'bills' ? 'Hóa đơn' :
        cat === 'housing' ? 'Nhà ở' :
        cat === 'travel' ? 'Du lịch' : 'Khác'
      ),
      datasets: [{
        data: categories.map(cat => totals[cat]),
        colors: categories.map(cat => getCategoryColor(cat)),
      }],
    };
  };

  const getDailyData = () => {
    // Generate daily data for the current month
    const daysInMonth = new Date(2024, 0, 0).getDate();
    const data = [];
    
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(2024, 0, i);
      const dateStr = date.toISOString().split('T')[0];
      const dayExpenses = expenses.filter(exp => 
        exp.date.toISOString().split('T')[0] === dateStr
      );
      const total = dayExpenses.reduce((sum, exp) => sum + exp.amount, 0);
      data.push(total);
    }

    return {
      labels: Array.from({ length: daysInMonth }, (_, i) => (i + 1).toString()),
      datasets: [{
        data,
        color: (opacity = 1) => `rgba(134, 65, 244, ${opacity})`,
      }],
    };
  };

  const categoryTotals = calculateCategoryTotals();
  const totalAmount = Object.values(categoryTotals).reduce((a, b) => a + b, 0);
  const chartData = getChartData();
  const dailyData = getDailyData();

  return (
    <ScrollView style={styles.container}>
      {/* Time Range Selector */}
      <View style={styles.timeRangeContainer}>
        <SegmentedButtons
          value={timeRange}
          onValueChange={(value) => setTimeRange(value as any)}
          buttons={[
            { value: 'week', label: 'Tuần' },
            { value: 'month', label: 'Tháng' },
            { value: 'year', label: 'Năm' },
          ]}
          style={styles.segmentedButtons}
        />
      </View>

      {/* Summary Cards */}
      <View style={styles.summaryRow}>
        <Card style={styles.summaryCard}>
          <Card.Content style={styles.summaryContent}>
            <Ionicons name="trending-up" size={24} color={theme.colors.success} />
            <Text style={styles.summaryAmount}>{formatCurrency(totalAmount)}</Text>
            <Text style={styles.summaryLabel}>Tổng chi tiêu</Text>
          </Card.Content>
        </Card>

        <Card style={styles.summaryCard}>
          <Card.Content style={styles.summaryContent}>
            <Ionicons name="calendar" size={24} color={theme.colors.primary} />
            <Text style={styles.summaryAmount}>{expenses.length}</Text>
            <Text style={styles.summaryLabel}>Giao dịch</Text>
          </Card.Content>
        </Card>
      </View>

      {/* Calendar */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Lịch chi tiêu</Text>
          <Calendar
            current={selectedDate}
            markedDates={markedDates}
            onDayPress={(day) => setSelectedDate(day.dateString)}
            theme={{
              backgroundColor: theme.colors.surface,
              calendarBackground: theme.colors.surface,
              textSectionTitleColor: theme.colors.text,
              selectedDayBackgroundColor: theme.colors.primary,
              selectedDayTextColor: '#ffffff',
              todayTextColor: theme.colors.primary,
              dayTextColor: theme.colors.text,
              textDisabledColor: theme.colors.textSecondary,
              dotColor: theme.colors.primary,
              selectedDotColor: '#ffffff',
              arrowColor: theme.colors.primary,
              monthTextColor: theme.colors.text,
              indicatorColor: theme.colors.primary,
            }}
            style={styles.calendar}
          />
        </Card.Content>
      </Card>

      {/* Daily Trend Chart */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Xu hướng hàng ngày</Text>
          <LineChart
            data={dailyData}
            width={width - 48}
            height={220}
            chartConfig={{
              backgroundColor: theme.colors.surface,
              backgroundGradientFrom: theme.colors.surface,
              backgroundGradientTo: theme.colors.surface,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(134, 65, 244, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
              style: {
                borderRadius: 16,
              },
              propsForDots: {
                r: '6',
                strokeWidth: '2',
                stroke: '#ffa726',
              },
            }}
            bezier
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      {/* Category Distribution */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Phân bổ theo danh mục</Text>
          <PieChart
            data={chartData.labels.map((label, index) => ({
              name: label,
              population: chartData.datasets[0].data[index],
              color: chartData.datasets[0].colors[index],
              legendFontColor: theme.colors.text,
              legendFontSize: 12,
            }))}
            width={width - 48}
            height={220}
            chartConfig={{
              color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
            }}
            accessor="population"
            backgroundColor="transparent"
            paddingLeft="15"
            style={styles.chart}
          />
        </Card.Content>
      </Card>

      {/* Category Breakdown */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Chi tiết danh mục</Text>
          {Object.entries(categoryTotals)
            .filter(([_, amount]) => amount > 0)
            .map(([category, amount]) => {
              const cat = category as ExpenseCategory;
              const percentage = totalAmount > 0 ? (amount / totalAmount * 100).toFixed(1) : '0';
              
              return (
                <View key={category} style={styles.categoryRow}>
                  <View style={styles.categoryInfo}>
                    <View style={[
                      styles.categoryIconContainer,
                      { backgroundColor: `${getCategoryColor(cat)}20` }
                    ]}>
                      <Ionicons 
                        name={getCategoryIcon(cat)} 
                        size={20} 
                        color={getCategoryColor(cat)} 
                      />
                    </View>
                    <View>
                      <Text style={styles.categoryName}>
                        {cat === 'food' ? 'Ăn uống' :
                         cat === 'transport' ? 'Di chuyển' :
                         cat === 'shopping' ? 'Mua sắm' :
                         cat === 'entertainment' ? 'Giải trí' :
                         cat === 'health' ? 'Sức khỏe' :
                         cat === 'education' ? 'Giáo dục' :
                         cat === 'bills' ? 'Hóa đơn' :
                         cat === 'housing' ? 'Nhà ở' :
                         cat === 'travel' ? 'Du lịch' : 'Khác'}
                      </Text>
                      <Text style={styles.categoryPercentage}>{percentage}%</Text>
                    </View>
                  </View>
                  <Text style={styles.categoryAmount}>{formatCurrency(amount)}</Text>
                </View>
              );
            })}
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  timeRangeContainer: {
    padding: theme.spacing.md,
  },
  segmentedButtons: {
    backgroundColor: theme.colors.surface,
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: theme.colors.surface,
  },
  summaryContent: {
    alignItems: 'center',
    padding: theme.spacing.md,
  },
  summaryAmount: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: theme.spacing.sm,
    marginBottom: theme.spacing.xs,
  },
  summaryLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  card: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  calendar: {
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  chart: {
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  categoryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.sm,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
  },
  categoryPercentage: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginTop: 2,
  },
  categoryAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
  },
});
