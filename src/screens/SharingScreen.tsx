import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  Share,
  Linking,
} from 'react-native';
import { Card, Button, TextInput, Switch, List, Divider } from 'react-native-paper';
import { Ionicons } from 'react-native-vector-icons';
import * as Clipboard from 'expo-clipboard';
import { theme } from '../utils/theme';
import { Expense, SharingLink } from '../types';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { expenseService } from '../features/expenses/services/expenseService';
import { sharingService } from '../features/sharing/services/sharingService';

type SharingScreenNavigationProp = StackNavigationProp<RootStackParamList, 'MainTabs'>;

export const SharingScreen: React.FC = () => {
  const navigation = useNavigation<SharingScreenNavigationProp>();
  const isFocused = useIsFocused();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [selectedExpenses, setSelectedExpenses] = useState<string[]>([]);
  const [viewOnly, setViewOnly] = useState(true);
  const [expiryDays, setExpiryDays] = useState(7);
  const [generatedLinks, setGeneratedLinks] = useState<SharingLink[]>([]);
  const [sharedLink, setSharedLink] = useState<string>('');

  useEffect(() => {
    loadExpenses();
    loadGeneratedLinks();
  }, [isFocused]);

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

  const loadGeneratedLinks = async () => {
    if (!isFocused) {
      return;
    }

    try {
      const nextLinks = await sharingService.getGeneratedLinks();
      setGeneratedLinks(nextLinks);
    } catch (error) {
      console.error('Error loading sharing links:', error);
      setGeneratedLinks([]);
    }
  };

  const toggleExpenseSelection = (expenseId: string) => {
    setSelectedExpenses(prev => {
      if (prev.includes(expenseId)) {
        return prev.filter(id => id !== expenseId);
      } else {
        return [...prev, expenseId];
      }
    });
  };

  const selectAllExpenses = () => {
    if (selectedExpenses.length === expenses.length) {
      setSelectedExpenses([]);
    } else {
      setSelectedExpenses(expenses.map(exp => exp.id));
    }
  };

  const generateShareLink = async () => {
    if (selectedExpenses.length === 0) {
      Alert.alert('Lỗi', 'Vui lòng chọn ít nhất một chi tiêu để chia sẻ.');
      return;
    }

    try {
      const { link, url } = await sharingService.createSharingLink(
        selectedExpenses,
        viewOnly,
        expiryDays
      );

      setSharedLink(url);
      setGeneratedLinks((prev) => [link, ...prev]);
      
      Alert.alert(
        'Thành công',
        'Đã tạo link chia sẻ. Bạn có thể copy hoặc chia sẻ ngay.',
        [
          { text: 'Copy Link', onPress: copyToClipboard },
          { text: 'Chia sẻ', onPress: shareLink },
          { text: 'OK', style: 'default' },
        ]
      );

    } catch (error) {
      console.error('Error generating share link:', error);
      Alert.alert('Lỗi', 'Không thể tạo link chia sẻ. Vui lòng thử lại.');
    }
  };

  const copyToClipboard = async () => {
    if (!sharedLink) return;
    
    try {
      await Clipboard.setStringAsync(sharedLink);
      Alert.alert('Thành công', 'Đã copy link vào clipboard.');
    } catch (error) {
      console.error('Error copying to clipboard:', error);
      Alert.alert('Lỗi', 'Không thể copy link.');
    }
  };

  const shareLink = async () => {
    if (!sharedLink) return;
    
    try {
      await Share.share({
        message: `Chia sẻ chi tiêu với bạn: ${sharedLink}`,
        title: 'Chia sẻ chi tiêu',
        url: sharedLink,
      });
    } catch (error) {
      console.error('Error sharing link:', error);
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('vi-VN');
  };

  const isLinkExpired = (expiresAt: Date) => {
    return new Date(expiresAt) < new Date();
  };

  const getCategoryIcon = (category: string) => {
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

  return (
    <ScrollView style={styles.container}>
      {/* Expense Selection */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Chọn chi tiêu để chia sẻ</Text>
          
          <View style={styles.selectAllRow}>
            <TouchableOpacity onPress={selectAllExpenses} style={styles.selectAllButton}>
              <Ionicons 
                name={selectedExpenses.length === expenses.length ? 'checkbox' : 'square-outline'} 
                size={24} 
                color={theme.colors.primary} 
              />
              <Text style={styles.selectAllText}>
                {selectedExpenses.length === expenses.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
              </Text>
            </TouchableOpacity>
            <Text style={styles.selectedCount}>
              Đã chọn: {selectedExpenses.length}/{expenses.length}
            </Text>
          </View>

          <Divider style={styles.divider} />

          {expenses.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="receipt-outline" size={48} color={theme.colors.textSecondary} />
              <Text style={styles.emptyStateText}>Không có chi tiêu để chia sẻ</Text>
            </View>
          ) : (
            expenses.map((expense) => (
              <TouchableOpacity
                key={expense.id}
                onPress={() => toggleExpenseSelection(expense.id)}
                style={styles.expenseItem}
              >
                <View style={styles.expenseCheckbox}>
                  <Ionicons 
                    name={selectedExpenses.includes(expense.id) ? 'checkbox' : 'square-outline'} 
                    size={20} 
                    color={theme.colors.primary} 
                  />
                </View>
                <View style={styles.expenseInfo}>
                  <Text style={styles.expenseDescription}>{expense.description}</Text>
                  <View style={styles.expenseDetails}>
                    <Ionicons 
                      name={getCategoryIcon(expense.category)} 
                      size={14} 
                      color={theme.colors.textSecondary} 
                    />
                    <Text style={styles.expenseDetailText}>
                      {formatDate(expense.date)} • {formatCurrency(expense.amount, expense.currency)}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </Card.Content>
      </Card>

      {/* Sharing Options */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Tùy chọn chia sẻ</Text>

          <View style={styles.optionRow}>
            <View style={styles.optionText}>
              <Text style={styles.optionLabel}>Chỉ xem</Text>
              <Text style={styles.optionDescription}>
                Người nhận chỉ có thể xem, không thể chỉnh sửa
              </Text>
            </View>
            <Switch
              value={viewOnly}
              onValueChange={setViewOnly}
              color={theme.colors.primary}
            />
          </View>

          <View style={styles.optionRow}>
            <View style={styles.optionText}>
              <Text style={styles.optionLabel}>Thời hạn link</Text>
              <Text style={styles.optionDescription}>
                Link sẽ hết hạn sau số ngày chỉ định
              </Text>
            </View>
            <View style={styles.expiryOptions}>
              {[1, 3, 7, 30].map((days) => (
                <TouchableOpacity
                  key={days}
                  onPress={() => setExpiryDays(days)}
                  style={[
                    styles.expiryButton,
                    expiryDays === days && styles.expiryButtonSelected
                  ]}
                >
                  <Text style={[
                    styles.expiryButtonText,
                    expiryDays === days && styles.expiryButtonTextSelected
                  ]}>
                    {days} ngày
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <Button
            mode="contained"
            onPress={generateShareLink}
            style={styles.generateButton}
            icon="link"
            disabled={selectedExpenses.length === 0}
          >
            Tạo link chia sẻ
          </Button>
        </Card.Content>
      </Card>

      {/* Generated Links */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Link đã tạo</Text>
          
          {generatedLinks.length === 0 ? (
            <View style={styles.emptyState}>
              <Ionicons name="link-outline" size={48} color={theme.colors.textSecondary} />
              <Text style={styles.emptyStateText}>Chưa có link nào được tạo</Text>
            </View>
          ) : (
            generatedLinks.map((link) => (
              <View key={link.id} style={styles.linkItem}>
                <View style={styles.linkHeader}>
                  <View style={styles.linkStatus}>
                    <Ionicons 
                      name={isLinkExpired(link.expiresAt) ? 'time-outline' : 'link'} 
                      size={16} 
                      color={isLinkExpired(link.expiresAt) ? theme.colors.error : theme.colors.success} 
                    />
                    <Text style={[
                      styles.linkStatusText,
                      isLinkExpired(link.expiresAt) && styles.linkExpiredText
                    ]}>
                      {isLinkExpired(link.expiresAt) ? 'Đã hết hạn' : 'Còn hiệu lực'}
                    </Text>
                  </View>
                  <Text style={styles.linkExpiry}>
                    Hết hạn: {formatDate(link.expiresAt)}
                  </Text>
                </View>
                
                <View style={styles.linkDetails}>
                  <Text style={styles.linkDetail}>
                    <Ionicons name="eye" size={14} color={theme.colors.textSecondary} />
                    <Text> {link.data.viewOnly ? 'Chỉ xem' : 'Có thể chỉnh sửa'}</Text>
                  </Text>
                  <Text style={styles.linkDetail}>
                    <Ionicons name="receipt" size={14} color={theme.colors.textSecondary} />
                    <Text> {link.data.expenseIds.length} chi tiêu</Text>
                  </Text>
                </View>

                <View style={styles.linkActions}>
                  <Button
                    mode="outlined"
                    onPress={() => {
                      // TODO: Copy this specific link
                      Alert.alert('Copy Link', 'Chức năng copy link cụ thể');
                    }}
                    style={styles.linkActionButton}
                    compact
                  >
                    Copy
                  </Button>
                  <Button
                    mode="outlined"
                    onPress={() => {
                      // TODO: Delete this link
                      Alert.alert('Xóa Link', 'Chức năng xóa link');
                    }}
                    style={styles.linkActionButton}
                    compact
                    textColor={theme.colors.error}
                  >
                    Xóa
                  </Button>
                </View>
              </View>
            ))
          )}
        </Card.Content>
      </Card>

      {/* Instructions */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Hướng dẫn sử dụng</Text>
          
          <View style={styles.instructionItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
            <Text style={styles.instructionText}>
              Chọn các chi tiêu bạn muốn chia sẻ với người thân
            </Text>
          </View>
          
          <View style={styles.instructionItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
            <Text style={styles.instructionText}>
              Tùy chỉnh quyền truy cập (chỉ xem hoặc có thể chỉnh sửa)
            </Text>
          </View>
          
          <View style={styles.instructionItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
            <Text style={styles.instructionText}>
              Chọn thời hạn link chia sẻ (1, 3, 7 hoặc 30 ngày)
            </Text>
          </View>
          
          <View style={styles.instructionItem}>
            <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
            <Text style={styles.instructionText}>
              Copy link và gửi cho người thân qua tin nhắn, email, hoặc mạng xã hội
            </Text>
          </View>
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
  selectAllRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  selectAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectAllText: {
    marginLeft: theme.spacing.sm,
    color: theme.colors.text,
    fontWeight: '500',
  },
  selectedCount: {
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  divider: {
    marginBottom: theme.spacing.md,
  },
  expenseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: `${theme.colors.border}50`,
  },
  expenseCheckbox: {
    marginRight: theme.spacing.md,
  },
  expenseInfo: {
    flex: 1,
  },
  expenseDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.colors.text,
    marginBottom: 2,
  },
  expenseDetails: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  expenseDetailText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    marginLeft: theme.spacing.xs,
  },
  emptyState: {
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  emptyStateText: {
    marginTop: theme.spacing.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  optionRow: {
    marginBottom: theme.spacing.lg,
  },
  optionText: {
    flex: 1,
    marginBottom: theme.spacing.sm,
  },
  optionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 2,
  },
  optionDescription: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  expiryOptions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  expiryButton: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  expiryButtonSelected: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  expiryButtonText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  expiryButtonTextSelected: {
    color: theme.colors.surface,
    fontWeight: '500',
  },
  generateButton: {
    backgroundColor: theme.colors.primary,
  },
  linkItem: {
    padding: theme.spacing.md,
    backgroundColor: `${theme.colors.border}10`,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
  },
  linkHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  linkStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  linkStatusText: {
    fontSize: 12,
    color: theme.colors.success,
    marginLeft: theme.spacing.xs,
  },
  linkExpiredText: {
    color: theme.colors.error,
  },
  linkExpiry: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  linkDetails: {
    flexDirection: 'row',
    gap: theme.spacing.md,
    marginBottom: theme.spacing.md,
  },
  linkDetail: {
    fontSize: 12,
    color: theme.colors.textSecondary,
  },
  linkActions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  linkActionButton: {
    flex: 1,
  },
  instructionItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.md,
  },
  instructionText: {
    flex: 1,
    marginLeft: theme.spacing.sm,
    color: theme.colors.text,
    fontSize: 14,
  },
});
