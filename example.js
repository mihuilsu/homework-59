import { compressFile, decompressFile } from './main.js';
import { writeFile, mkdir, readFile } from 'fs/promises';
import { existsSync } from 'fs';

console.log('🚀 Приклад використання функцій компресії та розпакування файлів\n');

/**
 * Демонстрація базової компресії та розпакування
 */
async function basicExample() {
  console.log('📝 Приклад 1: Базова компресія та розпакування');
  console.log('─'.repeat(50));
  
  try {
    // Створюємо директорію для прикладів, якщо не існує
    if (!existsSync('./files')) {
      await mkdir('./files', { recursive: true });
    }
    
    // Створюємо тестовий файл
    const testContent = `Це демонстраційний файл для тестування.
Він містить кілька рядків тексту.
Функція compressFile компресує його за допомогою Gzip.
А функція decompressFile розпакує його назад.`;
    
    await writeFile('./files/source.txt', testContent, 'utf-8');
    console.log('✅ Створено вихідний файл: ./files/source.txt');
    
    // Компресуємо файл
    console.log('\n🗜️  Компресування файлу...');
    const compressedPath = await compressFile('./files/source.txt');
    console.log(`✅ Файл компресовано: ${compressedPath}`);
    
    // Розпаковуємо файл
    console.log('\n📦 Розпакування файлу...');
    const decompressedPath = await decompressFile(
      compressedPath, 
      './files/source_decompressed.txt'
    );
    console.log(`✅ Файл розпаковано: ${decompressedPath}`);
    
    // Перевіряємо контент
    const decompressedContent = await readFile(decompressedPath, 'utf-8');
    console.log('\n🔍 Перевірка контенту:');
    console.log(`Оригінальний розмір: ${testContent.length} байт`);
    console.log(`Розпакований розмір: ${decompressedContent.length} байт`);
    console.log(`Контент збережено: ${testContent === decompressedContent ? '✅' : '❌'}`);
    
  } catch (error) {
    console.error('❌ Помилка:', error.message);
  }
  
  console.log('\n');
}

/**
 * Демонстрація генерації унікальних імен
 */
async function uniqueNamesExample() {
  console.log('📝 Приклад 2: Генерація унікальних імен файлів');
  console.log('─'.repeat(50));
  
  try {
    if (!existsSync('./files')) {
      await mkdir('./files', { recursive: true });
    }
    
    // Створюємо тестовий файл
    await writeFile('./files/test.txt', 'Тестовий контент', 'utf-8');
    console.log('✅ Створено файл: ./files/test.txt');
    
    // Компресуємо кілька разів
    console.log('\n🗜️  Компресування того самого файлу 3 рази...');
    const compressed1 = await compressFile('./files/test.txt');
    console.log(`  1. ${compressed1}`);
    
    const compressed2 = await compressFile('./files/test.txt');
    console.log(`  2. ${compressed2}`);
    
    const compressed3 = await compressFile('./files/test.txt');
    console.log(`  3. ${compressed3}`);
    
    console.log('\n✅ Кожен файл отримав унікальне ім\'я!');
    
  } catch (error) {
    console.error('❌ Помилка:', error.message);
  }
  
  console.log('\n');
}

/**
 * Демонстрація обробки помилок
 */
async function errorHandlingExample() {
  console.log('📝 Приклад 3: Обробка помилок');
  console.log('─'.repeat(50));
  
  // Спроба компресувати неіснуючий файл
  console.log('🔍 Спроба компресувати неіснуючий файл...');
  try {
    await compressFile('./non-existent-file.txt');
  } catch (error) {
    console.log('✅ Помилку оброблено коректно:');
    console.log(`   ${error.message}`);
  }
  
  // Спроба розпакувати неіснуючий файл
  console.log('\n🔍 Спроба розпакувати неіснуючий файл...');
  try {
    await decompressFile('./non-existent.gz', './output.txt');
  } catch (error) {
    console.log('✅ Помилку оброблено коректно:');
    console.log(`   ${error.message}`);
  }
  
  console.log('\n');
}

/**
 * Демонстрація роботи з великими файлами
 */
async function largeFileExample() {
  console.log('📝 Приклад 4: Робота з великим файлом');
  console.log('─'.repeat(50));
  
  try {
    if (!existsSync('./files')) {
      await mkdir('./files', { recursive: true });
    }
    
    // Створюємо "великий" файл (повторюємо текст багато разів)
    console.log('📄 Створення великого файлу...');
    const baseContent = 'Це повторюваний текст для симуляції великого файлу. ';
    const largeContent = baseContent.repeat(10000); // ~500KB
    
    await writeFile('./files/large.txt', largeContent, 'utf-8');
    const originalSize = Buffer.byteLength(largeContent, 'utf-8');
    console.log(`✅ Створено файл розміром: ${(originalSize / 1024).toFixed(2)} KB`);
    
    // Компресуємо
    console.log('\n🗜️  Компресування...');
    const startTime = Date.now();
    const compressedPath = await compressFile('./files/large.txt');
    const compressTime = Date.now() - startTime;
    console.log(`✅ Компресовано за ${compressTime} мс`);
    
    // Перевіряємо розмір компресованого файлу
    const compressedContent = await readFile(compressedPath);
    const compressedSize = compressedContent.length;
    const compressionRatio = ((1 - compressedSize / originalSize) * 100).toFixed(2);
    
    console.log(`📊 Оригінальний розмір: ${(originalSize / 1024).toFixed(2)} KB`);
    console.log(`📊 Компресований розмір: ${(compressedSize / 1024).toFixed(2)} KB`);
    console.log(`📊 Ступінь компресії: ${compressionRatio}%`);
    
    // Розпаковуємо
    console.log('\n📦 Розпакування...');
    const decompressStartTime = Date.now();
    const decompressedPath = await decompressFile(
      compressedPath, 
      './files/large_decompressed.txt'
    );
    const decompressTime = Date.now() - decompressStartTime;
    console.log(`✅ Розпаковано за ${decompressTime} мс`);
    
    // Перевіряємо цілісність
    const decompressedContent = await readFile(decompressedPath, 'utf-8');
    console.log(`🔍 Цілісність даних: ${largeContent === decompressedContent ? '✅ Збережено' : '❌ Пошкоджено'}`);
    
  } catch (error) {
    console.error('❌ Помилка:', error.message);
  }
  
  console.log('\n');
}

/**
 * Запуск всіх прикладів
 */
async function runAllExamples() {
  console.log('='.repeat(50));
  console.log('  ДЕМОНСТРАЦІЯ ФУНКЦІЙ КОМПРЕСІЇ ФАЙЛІВ');
  console.log('='.repeat(50));
  console.log('\n');
  
  await basicExample();
  await uniqueNamesExample();
  await errorHandlingExample();
  await largeFileExample();
  
  console.log('='.repeat(50));
  console.log('  ДЕМОНСТРАЦІЮ ЗАВЕРШЕНО');
  console.log('='.repeat(50));
  console.log('\n💡 Перевірте директорію ./files для перегляду створених файлів');
}

// Запускаємо приклади
runAllExamples().catch(console.error);
