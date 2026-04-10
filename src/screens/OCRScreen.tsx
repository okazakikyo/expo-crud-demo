import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Card, Button, TextInput, Chip, Divider } from 'react-native-paper';
import { Ionicons } from 'react-native-vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { theme } from '../utils/theme';
import { Expense, ExpenseCategory, PaymentMethod, OcrData, OcrItem } from '../types';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/AppNavigator';
import { expenseService } from '../features/expenses/services/expenseService';
import { localReceiptOcrService } from '../features/ocr/services/localReceiptOcrService';

type OCRScreenNavigationProp = StackNavigationProp<RootStackParamList, 'MainTabs'>;

export const OCRScreen: React.FC = () => {
  const navigation = useNavigation<OCRScreenNavigationProp>();
  const [ocrSupported, setOcrSupported] = useState(true);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('Dang quet OCR...');
  const [ocrData, setOcrData] = useState<OcrData | null>(null);
  const [expenseData, setExpenseData] = useState<Partial<Expense>>({
    amount: 0,
    currency: 'VND',
    category: 'food',
    description: '',
    date: new Date(),
    paymentMethod: 'cash',
    tags: [],
  });

  useEffect(() => {
    requestPermissions();
    setOcrSupported(localReceiptOcrService.isSupported());
  }, []);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Cần quyền truy cập', 'Ứng dụng cần quyền truy cập thư viện ảnh để quét hóa đơn.');
    }
  };

  const pickImage = async () => {
    try {
      if (!ocrSupported) {
        Alert.alert(
          'OCR chua san sang',
          'RNMLKitTextRecognition chua co trong runtime hien tai. Hay chay bang dev build/native build thay vi Expo Go.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets[0].uri) {
        setImageUri(result.assets[0].uri);
        processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh. Vui lòng thử lại.');
    }
  };

  const takePhoto = async () => {
    try {
      if (!ocrSupported) {
        Alert.alert(
          'OCR chua san sang',
          'RNMLKitTextRecognition chua co trong runtime hien tai. Hay chay bang dev build/native build thay vi Expo Go.'
        );
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 1,
      });

      if (!result.canceled && result.assets[0].uri) {
        setImageUri(result.assets[0].uri);
        processImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Error taking photo:', error);
      Alert.alert('Lỗi', 'Không thể chụp ảnh. Vui lòng thử lại.');
    }
  };

  const processImage = async (uri: string) => {
    setLoading(true);
      setLoadingMessage('Dang toi uu anh hoa don...');
      setOcrData(null);
    
    try {
      setLoadingMessage('Dang nhan dien van ban tu hoa don...');

      const result = await localReceiptOcrService.scanReceipt(uri);

      setImageUri(result.processedImageUri);
      setOcrData(result.ocrData);
      setExpenseData((prev) => ({
        ...prev,
        ...result.expenseDraft,
      }));

    } catch (error) {
      console.error('Error processing image:', error);
      const message =
        error instanceof Error ? error.message : 'Khong the xu ly OCR.';
      Alert.alert(
        'Loi OCR',
        `${message}\n\nOCR nay dung ML Kit tren thiet bi. Hay build dev client moi neu ban dang chay Expo Go.`
      );
    } finally {
      setLoading(false);
      setLoadingMessage('Dang quet OCR...');
    }
  };

  const handleSaveExpense = async () => {
    if (!expenseData.amount || expenseData.amount <= 0) {
      Alert.alert('Lỗi', 'Vui lòng nhập số tiền hợp lệ.');
      return;
    }

    if (!expenseData.description?.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập mô tả.');
      return;
    }

    try {
      await expenseService.createExpense({
        amount: expenseData.amount,
        currency: expenseData.currency ?? 'VND',
        category: expenseData.category ?? 'food',
        description: expenseData.description,
        date: expenseData.date ?? new Date(),
        paymentMethod: expenseData.paymentMethod ?? 'cash',
        tags: expenseData.tags ?? ['ocr'],
        receiptImageUri: imageUri ?? undefined,
        ocrData: ocrData ?? undefined,
      });

      Alert.alert('Thành công', 'Đã lưu chi tiêu từ hóa đơn.');

      setImageUri(null);
      setOcrData(null);
      setExpenseData({
        amount: 0,
        currency: 'VND',
        category: 'food',
        description: '',
        date: new Date(),
        paymentMethod: 'cash',
        tags: [],
      });
    } catch (error) {
      console.error('Error saving OCR expense:', error);
      Alert.alert('Lỗi', 'Không thể lưu chi tiêu từ hóa đơn.');
    }
  };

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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(amount);
  };

  return (
    <ScrollView style={styles.container}>
      {/* Image Capture Section */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Chụp/Chọn ảnh hóa đơn</Text>
          <Text style={styles.helperText}>
            Meo: chup tron to hoa don, dung nen toi, khong cat bo phan tong tien o cuoi bill.
          </Text>
          {!ocrSupported && (
            <Text style={styles.warningText}>
              OCR native chua san sang trong runtime hien tai. Hay tao dev build moi de dung ML Kit.
            </Text>
          )}
          
          {imageUri ? (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
              <TouchableOpacity
                style={styles.changeImageButton}
                onPress={() => setImageUri(null)}
              >
                <Ionicons name="close-circle" size={24} color={theme.colors.error} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.imagePlaceholder}>
              <Ionicons name="receipt-outline" size={64} color={theme.colors.textSecondary} />
              <Text style={styles.imagePlaceholderText}>
                Chọn ảnh hóa đơn để quét
              </Text>
            </View>
          )}

          <View style={styles.buttonRow}>
            <Button
              mode="outlined"
              onPress={pickImage}
              style={styles.button}
              icon="image"
              disabled={!ocrSupported}
            >
              Chọn từ thư viện
            </Button>
            <Button
              mode="contained"
              onPress={takePhoto}
              style={styles.button}
              icon="camera"
              disabled={!ocrSupported}
            >
              Chụp ảnh
            </Button>
          </View>
        </Card.Content>
      </Card>

      {/* OCR Results */}
      {loading && (
          <Card style={styles.card}>
          <Card.Content style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>{loadingMessage}</Text>
          </Card.Content>
        </Card>
      )}

      {ocrData && !loading && (
        <Card style={styles.card}>
          <Card.Content>
            <Text style={styles.cardTitle}>Kết quả quét</Text>
            
            {ocrData.merchantName && (
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>Nhà cung cấp:</Text>
                <Text style={styles.ocrValue}>{ocrData.merchantName}</Text>
              </View>
            )}

            {ocrData.totalAmount && (
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>Tổng tiền:</Text>
                <Text style={styles.ocrValue}>{formatCurrency(ocrData.totalAmount)}</Text>
              </View>
            )}

            {ocrData.provider && (
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>Cong nghe:</Text>
                <Text style={styles.ocrValue}>{ocrData.provider}</Text>
              </View>
            )}

            {ocrData.subtotal && (
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>Tam tinh:</Text>
                <Text style={styles.ocrValue}>{formatCurrency(ocrData.subtotal)}</Text>
              </View>
            )}

            {ocrData.tax && (
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>Thue/phi:</Text>
                <Text style={styles.ocrValue}>{formatCurrency(ocrData.tax)}</Text>
              </View>
            )}

            {ocrData.date && (
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>Ngày:</Text>
                <Text style={styles.ocrValue}>
                  {new Date(ocrData.date).toLocaleDateString('vi-VN')}
                </Text>
              </View>
            )}

            {ocrData.confidence !== undefined && (
              <View style={styles.ocrField}>
                <Text style={styles.ocrLabel}>Do tin cay:</Text>
                <Text style={styles.ocrValue}>
                  {Math.round(ocrData.confidence * 100)}%
                </Text>
              </View>
            )}

            {ocrData.items && ocrData.items.length > 0 && (
              <View style={styles.ocrItems}>
                <Text style={styles.ocrLabel}>Chi tiết:</Text>
                {ocrData.items.map((item, index) => (
                  <View key={index} style={styles.ocrItem}>
                    <Text style={styles.ocrItemText}>{item.description}</Text>
                    <Text style={styles.ocrItemText}>
                      {item.quantity} × {formatCurrency(item.unitPrice)} = {formatCurrency(item.total)}
                    </Text>
                  </View>
                ))}
              </View>
            )}

            <View style={styles.ocrRawText}>
              <Text style={styles.ocrLabel}>Văn bản gốc:</Text>
              <ScrollView style={styles.rawTextScroll}>
                <Text style={styles.rawText}>{ocrData.rawText}</Text>
              </ScrollView>
            </View>
          </Card.Content>
        </Card>
      )}

      {/* Expense Form */}
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Thông tin chi tiêu</Text>

          <TextInput
            label="Số tiền"
            value={expenseData.amount?.toString() || ''}
            onChangeText={(text) => setExpenseData(prev => ({
              ...prev,
              amount: parseFloat(text) || 0
            }))}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            left={<TextInput.Icon icon="cash" />}
          />

          <TextInput
            label="Mô tả"
            value={expenseData.description || ''}
            onChangeText={(text) => setExpenseData(prev => ({
              ...prev,
              description: text
            }))}
            style={styles.input}
            mode="outlined"
            multiline
            numberOfLines={2}
          />

          {/* Category Selection */}
          <Text style={styles.sectionLabel}>Danh mục</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity
                key={category}
                onPress={() => setExpenseData(prev => ({ ...prev, category }))}
              >
                <View style={[
                  styles.categoryChip,
                  expenseData.category === category && styles.categoryChipSelected
                ]}>
                  <Ionicons 
                    name={getCategoryIcon(category)} 
                    size={16} 
                    color={expenseData.category === category ? '#FFF' : theme.colors.text} 
                    style={styles.categoryIcon}
                  />
                  <Text style={[
                    styles.categoryText,
                    expenseData.category === category && styles.categoryTextSelected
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

          {/* Payment Method */}
          <Text style={styles.sectionLabel}>Phương thức thanh toán</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
          >
            {paymentMethods.map((method) => (
              <TouchableOpacity
                key={method}
                onPress={() => setExpenseData(prev => ({ ...prev, paymentMethod: method }))}
              >
                <View style={[
                  styles.categoryChip,
                  expenseData.paymentMethod === method && styles.categoryChipSelected
                ]}>
                  <Text style={[
                    styles.categoryText,
                    expenseData.paymentMethod === method && styles.categoryTextSelected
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

          {/* Tags */}
          <TextInput
            label="Tags (cách nhau bằng dấu phẩy)"
            value={expenseData.tags?.join(', ') || ''}
            onChangeText={(text) => setExpenseData(prev => ({
              ...prev,
              tags: text.split(',').map(tag => tag.trim()).filter(tag => tag)
            }))}
            style={styles.input}
            mode="outlined"
          />

          <Button
            mode="contained"
            onPress={handleSaveExpense}
            style={styles.saveButton}
            icon="content-save"
            disabled={loading}
          >
            Lưu chi tiêu
          </Button>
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
    backgroundColor: theme.colors.surface,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  helperText: {
    fontSize: 13,
    color: theme.colors.textSecondary,
    lineHeight: 18,
    marginBottom: theme.spacing.md,
  },
  warningText: {
    fontSize: 13,
    color: theme.colors.warning,
    lineHeight: 18,
    marginBottom: theme.spacing.md,
  },
  imagePreviewContainer: {
    position: 'relative',
    marginBottom: theme.spacing.md,
  },
  imagePreview: {
    width: '100%',
    height: 200,
    borderRadius: theme.borderRadius.md,
  },
  changeImageButton: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: theme.colors.surface,
    borderRadius: 12,
  },
  imagePlaceholder: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: `${theme.colors.border}20`,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.md,
    borderWidth: 2,
    borderColor: theme.colors.border,
    borderStyle: 'dashed',
  },
  imagePlaceholderText: {
    marginTop: theme.spacing.md,
    color: theme.colors.textSecondary,
    fontSize: 14,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  button: {
    flex: 1,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  loadingText: {
    marginTop: theme.spacing.md,
    color: theme.colors.text,
  },
  ocrField: {
    marginBottom: theme.spacing.sm,
  },
  ocrLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: 2,
  },
  ocrValue: {
    fontSize: 16,
    color: theme.colors.text,
  },
  ocrItems: {
    marginBottom: theme.spacing.md,
  },
  ocrItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: `${theme.colors.border}50`,
  },
  ocrItemText: {
    fontSize: 14,
    color: theme.colors.text,
  },
  ocrRawText: {
    marginTop: theme.spacing.md,
  },
  rawTextScroll: {
    maxHeight: 100,
    backgroundColor: `${theme.colors.border}20`,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm,
    marginTop: theme.spacing.xs,
  },
  rawText: {
    fontSize: 12,
    color: theme.colors.textSecondary,
    fontFamily: 'monospace',
  },
  input: {
    marginBottom: theme.spacing.md,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  categoryScroll: {
    flexDirection: 'row',
    marginBottom: theme.spacing.md,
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
  saveButton: {
    marginTop: theme.spacing.md,
    backgroundColor: theme.colors.primary,
  },
});
