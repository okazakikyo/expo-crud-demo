import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { requireOptionalNativeModule } from 'expo-modules-core';
import { ExpenseFormData, OcrData, OcrItem } from '../../../types';

type Rect = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

type TextElement = {
  text: string;
  frame: Rect;
  recognizedLanguages: string[];
};

type TextLine = {
  text: string;
  frame: Rect;
  recognizedLanguages: string[];
  elements: TextElement[];
};

type Block = {
  text: string;
  frame: Rect;
  recognizedLanguages: string[];
  lines: TextLine[];
};

type Text = {
  text: string;
  blocks: Block[];
};

type NativeMlKitModule = {
  recognizeText: (imagePath: string) => Promise<Text>;
};

type ReceiptOcrResult = {
  processedImageUri: string;
  ocrData: OcrData;
  expenseDraft: Partial<ExpenseFormData>;
};

type ParsedRow = {
  description: string;
  quantity: number;
  total: number;
  unitPrice: number;
  top: number;
};

const moneyPattern = /-?\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?|-?\d+(?:[.,]\d{2})/g;
const datePattern =
  /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/;
const skipKeywords = [
  'tong',
  'tong cong',
  'thanh tien',
  'tam tinh',
  'subtotal',
  'tax',
  'vat',
  'giam gia',
  'discount',
  'cash',
  'change',
  'tien mat',
  'visa',
  'master',
  'cam on',
  'thank',
];

const totalKeywords = ['tong', 'tong cong', 'thanh tien', 'total', 'tong thanh toan'];
const subtotalKeywords = ['tam tinh', 'subtotal', 'truoc thue'];
const taxKeywords = ['vat', 'tax', 'thue', 'service charge', 'phi dv'];

const normalizeText = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const parseMoneyValue = (text: string): number | undefined => {
  const matches = text.match(moneyPattern);
  if (!matches?.length) {
    return undefined;
  }

  const candidate = matches[matches.length - 1];
  const sanitized = candidate.replace(/[^\d.,-]/g, '');

  if (sanitized.includes(',') && sanitized.includes('.')) {
    return Number(sanitized.replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'));
  }

  if (/,(\d{3})/.test(sanitized)) {
    return Number(sanitized.replace(/,/g, ''));
  }

  if (/\.(\d{3})/.test(sanitized)) {
    return Number(sanitized.replace(/\./g, ''));
  }

  return Number(sanitized.replace(',', '.'));
};

const containsMoney = (text: string) =>
  /-?\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{2})?|-?\d+(?:[.,]\d{2})/.test(text);

const parseDateValue = (text: string): Date | undefined => {
  const match = text.match(datePattern);
  if (!match) {
    return undefined;
  }

  const [, dayText, monthText, yearText] = match;
  const day = Number(dayText);
  const month = Number(monthText);
  const year = yearText.length === 2 ? 2000 + Number(yearText) : Number(yearText);
  const parsed = new Date(year, month - 1, day);

  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
};

const getElementCenterX = (element: TextElement) =>
  (element.frame.left + element.frame.right) / 2;

const lineRightAmountElement = (line: TextLine, receiptWidth: number) => {
  const amountElements = line.elements.filter((element) => {
    const text = normalizeText(element.text);
    return containsMoney(text.replace(/\s/g, ''));
  });

  const sorted = amountElements
    .filter((element) => getElementCenterX(element) > receiptWidth * 0.45)
    .sort((a, b) => getElementCenterX(b) - getElementCenterX(a));

  return sorted[0];
};

const isKeywordLine = (text: string, keywords: string[]) => {
  const normalized = normalizeText(text);
  return keywords.some((keyword) => normalized.includes(keyword));
};

const shouldSkipLine = (line: TextLine) => {
  const normalized = normalizeText(line.text);
  return skipKeywords.some((keyword) => normalized.includes(keyword));
};

const buildDescription = (
  line: TextLine,
  amountElement: TextElement | undefined,
  quantityElement: TextElement | undefined
) => {
  const excluded = new Set<string>();
  if (amountElement) excluded.add(amountElement.text);
  if (quantityElement) excluded.add(quantityElement.text);

  const leftSide = line.elements
    .filter((element) => {
      if (excluded.has(element.text)) return false;
      if (amountElement && element.frame.left >= amountElement.frame.left) return false;
      return true;
    })
    .sort((a, b) => a.frame.left - b.frame.left)
    .map((element) => element.text)
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (leftSide.length > 0) {
    return leftSide;
  }

  return line.text.replace(moneyPattern, '').replace(/\b\d+\b/g, '').trim();
};

const parseQuantity = (
  line: TextLine,
  amountElement: TextElement | undefined,
  receiptWidth: number
) => {
  const quantityElement = line.elements.find((element) => {
    const normalized = element.text.trim();
    const centerX = getElementCenterX(element);
    if (!/^\d+(?:[.,]\d+)?$/.test(normalized)) {
      return false;
    }

    if (amountElement && centerX >= amountElement.frame.left) {
      return false;
    }

    return centerX > receiptWidth * 0.25;
  });

  const quantity = quantityElement
    ? Number(quantityElement.text.replace(',', '.'))
    : 1;

  return {
    quantity: quantity > 0 ? quantity : 1,
    quantityElement,
  };
};

const parseReceiptItems = (ocr: Text): ParsedRow[] => {
  const lines = ocr.blocks
    .flatMap((block) => block.lines)
    .sort((a, b) => a.frame.top - b.frame.top);

  const receiptWidth = Math.max(
    ...ocr.blocks.map((block) => block.frame.right),
    1000
  );

  const rows: ParsedRow[] = [];
  let currentRow: ParsedRow | null = null;

  for (const line of lines) {
    const amountElement = lineRightAmountElement(line, receiptWidth);
    const amount = amountElement ? parseMoneyValue(amountElement.text) : undefined;

    if (!amount) {
      const maybeContinuation = normalizeText(line.text);
      if (
        currentRow &&
        maybeContinuation.length > 0 &&
        !shouldSkipLine(line) &&
        !parseDateValue(line.text)
      ) {
        currentRow.description = `${currentRow.description} ${line.text}`.trim();
      }
      continue;
    }

    if (shouldSkipLine(line)) {
      continue;
    }

    const { quantity, quantityElement } = parseQuantity(
      line,
      amountElement,
      receiptWidth
    );
    const description = buildDescription(line, amountElement, quantityElement);

    if (!description) {
      continue;
    }

    currentRow = {
      description,
      quantity,
      total: amount,
      unitPrice: Math.round(amount / quantity),
      top: line.frame.top,
    };
    rows.push(currentRow);
  }

  return rows.filter((row) => row.total > 0 && row.description.length > 1);
};

const findAmountByKeywords = (ocr: Text, keywords: string[]) => {
  const lines = ocr.blocks.flatMap((block) => block.lines);

  for (const line of lines) {
    if (!isKeywordLine(line.text, keywords)) {
      continue;
    }

    const amount = parseMoneyValue(line.text);
    if (amount) {
      return amount;
    }
  }

  return undefined;
};

const findMerchantName = (ocr: Text) => {
  const lines = ocr.blocks
    .flatMap((block) => block.lines)
    .sort((a, b) => a.frame.top - b.frame.top);

  for (const line of lines.slice(0, 5)) {
    const normalized = normalizeText(line.text);
    if (
      normalized.length > 2 &&
      !parseDateValue(line.text) &&
      !parseMoneyValue(line.text)
    ) {
      return line.text.trim();
    }
  }

  return undefined;
};

const buildRawText = (ocr: Text) =>
  ocr.blocks
    .flatMap((block) => block.lines)
    .sort((a, b) => a.frame.top - b.frame.top)
    .map((line) => line.text)
    .join('\n');

const buildExpenseDraft = (ocrData: OcrData): Partial<ExpenseFormData> => ({
  amount: ocrData.totalAmount ?? 0,
  currency: ocrData.currency ?? 'VND',
  category: 'food',
  description:
    ocrData.merchantName ||
    ocrData.items?.map((item) => item.description).slice(0, 2).join(', ') ||
    'Hoa don OCR',
  date: ocrData.date ?? new Date(),
  paymentMethod: 'cash',
  tags: ['ocr', 'mlkit'],
});

const getRecognizeText = () => {
  const nativeModule = requireOptionalNativeModule<NativeMlKitModule>(
    'RNMLKitTextRecognition'
  );

  if (!nativeModule || typeof nativeModule.recognizeText !== 'function') {
    throw new Error(
      'RNMLKitTextRecognition native module chua san sang. Hay chay app bang dev build/native build, khong dung Expo Go.'
    );
  }

  return nativeModule.recognizeText;
};

export const localReceiptOcrService = {
  isSupported(): boolean {
    try {
      getRecognizeText();
      return true;
    } catch {
      return false;
    }
  },

  async scanReceipt(imageUri: string): Promise<ReceiptOcrResult> {
    const recognizeText = getRecognizeText();

    const manipulated = await manipulateAsync(
      imageUri,
      [{ resize: { width: 2000 } }],
      {
        compress: 1,
        format: SaveFormat.JPEG,
      }
    );

    const recognized = await recognizeText(manipulated.uri);
    const items = parseReceiptItems(recognized);

    const date = parseDateValue(recognized.text);
    const subtotal = findAmountByKeywords(recognized, subtotalKeywords);
    const tax = findAmountByKeywords(recognized, taxKeywords);
    const totalAmount =
      findAmountByKeywords(recognized, totalKeywords) ??
      items.reduce((sum, item) => sum + item.total, 0);

    const ocrData: OcrData = {
      rawText: buildRawText(recognized),
      merchantName: findMerchantName(recognized),
      totalAmount,
      subtotal,
      tax,
      currency: 'VND',
      provider: 'mlkit-ocr',
      date,
      items: items.map<OcrItem>((item) => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.total,
      })),
    };

    return {
      processedImageUri: manipulated.uri,
      ocrData,
      expenseDraft: buildExpenseDraft(ocrData),
    };
  },
};
