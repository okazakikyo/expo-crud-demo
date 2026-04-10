import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import { Card, Button, Chip, Divider } from 'react-native-paper';
import { Ionicons } from 'react-native-vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { theme } from '../utils/theme';
import { Expense, ExpenseCategory, PaymentMethod } from '../types';
import { RootStackParamList } from '../navigation/AppNavigator';
import { expenseService } from '../features/expenses/services/expenseService';

type ExpenseDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ExpenseDetail'>;
type ExpenseDetailScreenRouteProp = RouteProp<RootStackParamList, 'ExpenseDetail'>;

export const ExpenseDetailScreen: React.FC = () => {
  const navigation = useNavigation<ExpenseDetailScreenNavigationProp>();
  const route = useRoute<ExpenseDetailScreenRouteProp>();
  const { expenseId } = route.params;
  
  const [expense, setExpense] = useState<Expense | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExpense();
  }, [expenseId]);

  const loadExpense = async () => {
    setLoading(true);
    try {
      const nextExpense = await expenseService.getExpense(expenseId);
      setExpense(nextExpense);
    } catch (error) {
      console.error('Error loading expense:', error);
      Alert.alert('Lỗi', 'Không thể tải thông tin chi tiêu.');
    } finally {
      setLoading(false);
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

  const getCategoryName = (category: ExpenseCategory) => {
    switch (category) {
      case 'food': return 'Ăn uống';
      case 'transport': return 'Di chuyển';
      case 'shopping': return 'Mua sắm';
      case 'entertainment': return 'Giải trí';
      case 'health': return 'Sức khỏe';
      case 'education': return 'Giáo dục';
      case 'bills': return 'Hóa đơn';
      case 'housing': return 'Nhà ở';
      case 'travel': return 'Du lịch';
      default: return 'Khác';
    }
  };

  const getPaymentMethodName = (method: PaymentMethod) => {
    switch (method) {
      case 'cash': return 'Tiền mặt';
      case 'credit_card': return 'Thẻ tín dụng';
      case 'debit_card': return 'Thẻ ghi nợ';
      case 'bank_transfer': return 'Chuyển khoản';
      case 'digital_wallet': return 'Ví điện tử';
      default: return 'Khác';
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('vi-VN', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleEdit = () => {
    // TODO: Navigate to edit screen
    Alert.alert('Chỉnh sửa', 'Chức năng chỉnh sửa chi tiêu');
  };

  const handleDelete = () => {
    Alert.alert(
      'Xóa chi tiêu',
      'Bạn có chắc chắn muốn xóa chi tiêu này?',
      [
        { text: 'Hủy', style: 'cancel' },
        { 
          text: 'Xóa', 
          style: 'destructive',
          onPress: confirmDelete
        },
      ]
    );
  };

  const confirmDelete = async () => {
    try {
      await expenseService.deleteExpense(expenseId);
      Alert.alert('Thành công', 'Đã xóa chi tiêu.');
      navigation.goBack();
    } catch (error) {
      console.error('Error deleting expense:', error);
      Alert.alert('Lỗi', 'Không thể xóa chi tiêu.');
    }
  };

  const handleShare = () => {
    // TODO: Share expense
    Alert.alert('Chia sẻ', 'Chức năng chia sẻ chi tiêu');
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Đang tải...</Text>
      </View>
    );
  }

  if (!expense) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color={theme.colors.error} />
        <Text style={styles.errorText}>Không tìm thấy chi tiêu</Text>
        <Button mode="contained" onPress={() => navigation.goBack()}>
          Quay lại
        </Button>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Header Card */}
      <Card style={styles.headerCard}>
        <Card.Content>
          <View style={styles.headerRow}>
            <View style={[
              styles.categoryIconContainer,
              { backgroundColor: `${getCategoryColor(expense.category)}20` }
            ]}>
              <Ionicons 
                name={getCategoryIcon(expense.category)} 
                size={32} 
                color={getCategoryColor(expense.category)} 
              />
            </View>
            <View style={styles.headerInfo}>
              <Text style={styles.amountText}>
                {formatCurrency(expense.amount, expense.currency)}
              </Text>
              <Text style={styles.categoryText}>
                {getCategoryName(expense.category)}
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Details Card */}
      <Card style={styles.detailsCard}>
        <Card.Content>
          <Text style={styles.sectionTitle}>Thông tin chi tiết</Text>
          
          <View style={styles.detailRow}>
            <Ionicons name="document-text-outline" size={20} color={theme.colors.textSecondary} />
            <View style={styles.detailInfo}>
              <Text style={styles.detailLabel}>Mô tả</Text>
              <Text style={styles.detailValue}>{expense.description}</Text>
            </View>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.detailRow}>
            <Ionicons name="calendar-outline" size={20} color={theme.colors.textSecondary} />
            <View style={styles.detailInfo}>
              <Text style={styles.detailLabel}>Ngày</Text>
              <Text style={styles.detailValue}>{formatDate(expense.date)}</Text>
            </View>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.detailRow}>
            <Ionicons name="card-outline" size={20} color={theme.colors.textSecondary} />
            <View style={styles.detailInfo}>
              <Text style={styles.detailLabel}>Phương thức thanh toán</Text>
              <Text style={styles.detailValue}>{getPaymentMethodName(expense.paymentMethod)}</Text>
            </View>
          </View>

          <Divider style={styles.divider} />

          <View style={styles.detailRow}>
            <Ionicons name="time-outline" size={20} color={theme.colors.textSecondary} />
            <View style={styles.detailInfo}>
              <Text style={styles.detailLabel}>Thời gian tạo</Text>
              <Text style={styles.detailValue}>
                {new Date(expense.createdAt).toLocaleString('vi-VN')}
              </Text>
            </View>
          </View>
        </Card.Content>
      </Card>

      {/* Tags Card */}
      {expense.tags && expense.tags.length > 0 && (
        <Card style={styles.tagsCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Tags</Text>
            <View style={styles.tagsContainer}>
              {expense.tags.map((tag, index) => (
                <Chip key={index} style={styles.tagChip} textStyle={styles.tagText}>
                  {tag}
                </Chip>
              ))}
            </View>
          </Card.Content>
        </Card>
      )}

      {/* Receipt Image */}
      {expense.receiptImageUri && (
        <Card style={styles.receiptCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Hình ảnh hóa đơn</Text>
            <TouchableOpacity style={styles.receiptImageContainer}>
              <Image 
                source={{ uri: expense.receiptImageUri }} 
                style={styles.receiptImage}
                resizeMode="cover"
              />
              <View style={styles.imageOverlay}>
                <Ionicons name="expand-outline" size={24} color="#FFF" />
                <Text style={styles.imageOverlayText}>Xem ảnh</Text>
              </View>
            </TouchableOpacity>
          </Card.Content>
        </Card>
      )}

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <Button
          mode="outlined"
          onPress={handleShare}
          style={styles.actionButton}
          icon="share"
        >
          Chia sẻ
        </Button>
        <Button
          mode="outlined"
          onPress={handleEdit}
          style={styles.actionButton}
          icon="pencil"
        >
          Chỉnh sửa
        </Button>
        <Button
          mode="contained"
          onPress={handleDelete}
          style={[styles.actionButton, styles.deleteButton]}
          icon="delete"
          textColor="#FFF"
        >
          Xóa
        </Button>
      </View>

      {/* OCR Data (if available) */}
      {expense.ocrData && (
        <Card style={styles.ocrCard}>
          <Card.Content>
            <Text style={styles.sectionTitle}>Dữ liệu từ OCR</Text>
            {expense.ocrData.merchantName && (
              <Text style={styles.ocrText}>
                <Text style={styles.ocrLabel}>Nhà cung cấp: </Text>
                {expense.ocrData.merchantName}
              </Text>
            )}
            {expense.ocrData.items && expense.ocrData.items.length > 0 && (
              <View style={styles.ocrItems}>
                <Text style={styles.ocrLabel}>Chi tiết:</Text>
                {expense.ocrData.items.map((item, index) => (
                  <Text key={index} style={styles.ocrItem}>
                    • {item.description}: {formatCurrency(item.total, expense.currency)}
                  </Text>
                ))}
              </View>
            )}
          </Card.Content>
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  errorText: {
    fontSize: 18,
    color: theme.colors.text,
    marginVertical: theme.spacing.md,
  },
  headerCard: {
    margin: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  headerInfo: {
    flex: 1,
  },
  amountText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  categoryText: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  detailsCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: theme.spacing.sm,
  },
  detailInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  detailLabel: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 14,
    color: theme.colors.text,
  },
  divider: {
    marginVertical: theme.spacing.xs,
  },
  tagsCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  tagChip: {
    backgroundColor: `${theme.colors.primary}20`,
  },
  tagText: {
    color: theme.colors.primary,
    fontSize: 12,
  },
  receiptCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  receiptImageContainer: {
    position: 'relative',
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  receiptImage: {
    width: '100%',
    height: 200,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageOverlayText: {
    color: '#FFF',
    marginTop: theme.spacing.xs,
    fontSize: 14,
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    gap: theme.spacing.sm,
  },
  actionButton: {
    flex: 1,
  },
  deleteButton: {
    backgroundColor: theme.colors.error,
  },
  ocrCard: {
    marginHorizontal: theme.spacing.md,
    marginBottom: theme.spacing.xl,
    backgroundColor: theme.colors.surface,
  },
  ocrText: {
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  ocrLabel: {
    fontWeight: '600',
    color: theme.colors.text,
  },
  ocrItems: {
    marginTop: theme.spacing.sm,
  },
  ocrItem: {
    fontSize: 13,
    color: theme.colors.text,
    marginLeft: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
});
