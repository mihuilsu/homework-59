# Документація: Функції компресії та розпакування файлів

## Опис

Цей модуль надає дві основні асинхронні функції для роботи з компресією файлів за допомогою алгоритму Gzip:
- `compressFile` - для компресії файлів
- `decompressFile` - для розпакування компресованих файлів

## Особливості

✅ **Асинхронна робота** - використання async/await для неблокуючих операцій  
✅ **Автоматична генерація унікальних імен** - уникнення перезапису існуючих файлів  
✅ **Надійна обробка помилок** - детальні повідомлення про помилки  
✅ **Потокова обробка** - ефективне використання пам'яті для великих файлів  
✅ **ESM модулі** - сучасний синтаксис ES6+  
✅ **Готовність до тестування** - легке мокування для JEST  

## Встановлення

Модуль використовує вбудовані модулі Node.js, тому додаткових залежностей не потрібно.

```bash
# Переконайтеся, що у вашому package.json є:
{
  "type": "module"
}
```

## Використання

### Базовий приклад

```javascript
import { compressFile, decompressFile } from './homework-solution.js';

async function example() {
  try {
    // Компресуємо файл
    const compressedPath = await compressFile('./files/source.txt');
    console.log('Файл компресовано:', compressedPath);
    // Виведе: ./files/source.txt.gz
    
    // Розпаковуємо файл
    const decompressedPath = await decompressFile(
      compressedPath, 
      './files/restored.txt'
    );
    console.log('Файл розпаковано:', decompressedPath);
    // Виведе: ./files/restored.txt
  } catch (error) {
    console.error('Помилка:', error.message);
  }
}

example();
```

### Компресія файлу

```javascript
import { compressFile } from './homework-solution.js';

// Проста компресія
const compressed = await compressFile('./data/document.txt');
// Результат: ./data/document.txt.gz

// Якщо document.txt.gz вже існує, буде створено document.txt_1.gz
const compressed2 = await compressFile('./data/document.txt');
// Результат: ./data/document.txt_1.gz
```

### Розпакування файлу

```javascript
import { decompressFile } from './homework-solution.js';

// Розпакувати у вказане місце
const decompressed = await decompressFile(
  './archive/backup.txt.gz',
  './restored/backup.txt'
);

// Якщо ./restored/backup.txt вже існує, буде створено backup_1.txt
```

### Обробка помилок

```javascript
import { compressFile, decompressFile } from './homework-solution.js';

async function safeCompress(filePath) {
  try {
    const result = await compressFile(filePath);
    return { success: true, path: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

// Використання
const result = await safeCompress('./data/file.txt');
if (result.success) {
  console.log('Успішно компресовано:', result.path);
} else {
  console.error('Помилка:', result.error);
}
```

## API Довідник

### `compressFile(filePath)`

Компресує файл за допомогою алгоритму Gzip.

**Параметри:**
- `filePath` (string) - Шлях до файлу, який потрібно компресувати

**Повертає:**
- `Promise<string>` - Шлях до компресованого файлу

**Викидає:**
- `Error` - Якщо файл не існує або недоступний для читання
- `Error` - Якщо виникла помилка під час компресії

**Приклад:**
```javascript
const compressed = await compressFile('./data/report.pdf');
console.log(compressed); // './data/report.pdf.gz'
```

### `decompressFile(compressedFilePath, destinationFilePath)`

Розпаковує компресований Gzip файл.

**Параметри:**
- `compressedFilePath` (string) - Шлях до компресованого файлу
- `destinationFilePath` (string) - Шлях, де буде збережено розпакований файл

**Повертає:**
- `Promise<string>` - Шлях до розпакованого файлу

**Викидає:**
- `Error` - Якщо компресований файл не існує або недоступний
- `Error` - Якщо виникла помилка під час розпакування

**Приклад:**
```javascript
const decompressed = await decompressFile(
  './archive/data.json.gz',
  './output/data.json'
);
console.log(decompressed); // './output/data.json'
```

### `generateUniqueFileName(filePath)` *(допоміжна функція)*

Генерує унікальне ім'я файлу, додаючи номер, якщо файл вже існує.

**Параметри:**
- `filePath` (string) - Базовий шлях до файлу

**Повертає:**
- `Promise<string>` - Унікальний шлях до файлу

**Приклад:**
```javascript
// Якщо file.txt існує:
const unique = await generateUniqueFileName('./file.txt');
console.log(unique); // './file_1.txt'
```

## Тестування

### Запуск тестів

```bash
# Встановіть Jest, якщо ще не встановлено
npm install --save-dev jest @jest/globals

# Запустіть тести
npm test
```

### Приклад тесту

```javascript
import { compressFile, decompressFile } from './homework-solution.js';
import { writeFile, readFile } from 'fs/promises';

test('компресія та розпакування зберігає контент', async () => {
  const content = 'Тестовий контент';
  await writeFile('./test.txt', content);
  
  const compressed = await compressFile('./test.txt');
  const decompressed = await decompressFile(compressed, './test-out.txt');
  
  const result = await readFile(decompressed, 'utf-8');
  expect(result).toBe(content);
});
```

## Технічні деталі

### Використані модулі Node.js

- `fs` - файлові операції
- `fs/promises` - асинхронні файлові операції
- `zlib` - компресія Gzip
- `stream/promises` - потокова обробка
- `path` - робота зі шляхами

### Алгоритм роботи

**compressFile:**
1. Перевіряє доступність вихідного файлу
2. Формує шлях для компресованого файлу (додає .gz)
3. Генерує унікальне ім'я, якщо файл вже існує
4. Створює потоки читання → компресії → запису
5. Виконує компресію через pipeline
6. Повертає шлях до компресованого файлу

**decompressFile:**
1. Перевіряє доступність компресованого файлу
2. Генерує унікальне ім'я для розпакованого файлу
3. Створює потоки читання → розпакування → запису
4. Виконує розпакування через pipeline
5. Повертає шлях до розпакованого файлу

### Обробка великих файлів

Функції використовують потокову обробку (streams), що дозволяє ефективно працювати з файлами будь-якого розміру без завантаження всього контенту в пам'ять.

```javascript
// Працює ефективно навіть для файлів розміром в гігабайти
await compressFile('./large-database-dump.sql'); // ✅
```

## Поширені сценарії використання

### 1. Бекап файлів

```javascript
import { compressFile } from './homework-solution.js';
import { readdir } from 'fs/promises';

async function backupFolder(folderPath) {
  const files = await readdir(folderPath);
  const results = [];
  
  for (const file of files) {
    const compressed = await compressFile(`${folderPath}/${file}`);
    results.push(compressed);
  }
  
  return results;
}
```

### 2. Обробка завантажених файлів

```javascript
async function processUpload(uploadedFile) {
  // Компресуємо для зберігання
  const compressed = await compressFile(uploadedFile.path);
  
  // Зберігаємо інформацію в базі даних
  await db.saveFile({
    originalName: uploadedFile.name,
    compressedPath: compressed,
    size: uploadedFile.size
  });
}
```

### 3. Автоматичне архівування логів

```javascript
import { compressFile } from './homework-solution.js';
import { rename } from 'fs/promises';

async function rotateLog(logFile) {
  const date = new Date().toISOString().split('T')[0];
  const archivePath = `./logs/archive/log-${date}.txt`;
  
  // Переміщуємо поточний лог
  await rename(logFile, archivePath);
  
  // Компресуємо архівний лог
  await compressFile(archivePath);
}
```

## Обмеження та рекомендації

⚠️ **Важливо:**
- Файли повинні існувати та бути доступними для читання
- Потрібні права на запис у директорію призначення
- Функції не видаляють вихідні файли автоматично

💡 **Рекомендації:**
- Використовуйте try-catch для обробки помилок
- Для великих файлів процес може зайняти час
- Завжди перевіряйте наявність вільного місця на диску

## Ліцензія

MIT

## Автор

Розроблено як частина домашнього завдання #58 з JavaScript
