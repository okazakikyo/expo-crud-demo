# Expense Tracker (Expo + Supabase)

Ung dung quan ly chi tieu tren Expo (React Native), co OCR hoa don, thong ke, va tao link chia se. Du lieu uu tien luu tren Supabase; neu chua cau hinh Supabase thi tu dong fallback ve AsyncStorage de dev local.

## Chuc nang chinh

- Quan ly chi tieu: tao, sua, xoa, xem chi tiet, loc theo danh muc.
- Thong ke chi tieu theo thang va theo danh muc.
- OCR hoa don (ML Kit) de trich xuat thong tin va tao nhanh expense.
- Tao sharing link tu danh sach expense.

## Tech stack

- Expo SDK 54 + React Native 0.81
- React Navigation (bottom tabs + stack)
- React Native Paper (UI)
- Supabase JS v2
- AsyncStorage (fallback/offline local)
- ML Kit text recognition qua `@infinitered/react-native-mlkit-text-recognition`

## Quick start

```bash
npm install
cp .env.example .env
npm run start
```

Lenh hay dung:

```bash
npm run ios
npm run android
npm run web
```

## ENV config

Can 2 bien trong `.env`:

```bash
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Neu thieu 1 trong 2 bien tren, app se khong dung remote DB va se fallback ve AsyncStorage.

## Luu y OCR runtime

OCR dung native module ML Kit. Vi vay:

- Expo Go co the khong co module native OCR.
- Nen chay bang dev build/native build khi can OCR on-device.

## Cau truc source hien tai

```text
.
|-- App.tsx
|-- src/
|   |-- components/                 # UI co san (task form/card, button)
|   |-- features/
|   |   |-- expenses/
|   |   |   |-- data/expenseRepository.ts
|   |   |   `-- services/expenseService.ts
|   |   |-- ocr/
|   |   |   `-- services/localReceiptOcrService.ts
|   |   `-- sharing/
|   |       |-- data/sharingRepository.ts
|   |       `-- services/sharingService.ts
|   |-- lib/supabase/client.ts      # tao Supabase client + check env
|   |-- navigation/AppNavigator.tsx # stack + tabs
|   |-- screens/                    # man hinh chinh cua app
|   |-- shared/types/database.ts    # DB type mapping cho Supabase
|   |-- types/index.ts              # domain types (expense, sharing, ocr, ...)
|   `-- utils/
|       |-- expenseService.ts       # compatibility re-export
|       |-- supabase.ts             # compatibility re-export
|       `-- taskService.ts          # module task legacy (AsyncStorage)
|-- docs/supabase-schema.sql
`-- supabase/migrations/20260409072524_init_expenses_and_sharing.sql
```

## Data flow (tom tat)

- UI (`src/screens/*`) goi service trong `src/features/*/services`.
- Service goi repository (`src/features/*/data`) de doc/ghi data.
- Repository uu tien Supabase; neu loi hoac thieu env thi fallback local storage.

## Supabase

Schema va migration hien tai co 2 bang:

- `public.expenses`
- `public.sharing_links`

File lien quan:

- `docs/supabase-schema.sql`
- `supabase/migrations/20260409072524_init_expenses_and_sharing.sql`

Script ho tro Supabase trong `package.json`:

```bash
npm run db:start
npm run db:stop
npm run db:migration:new
npm run db:migration:list
```

Luu y: chinh sach RLS trong migration hien tai dang de mo (`using (true)`), phu hop local/dev; can siet lai truoc khi dua production.
# expo-crud-demo
