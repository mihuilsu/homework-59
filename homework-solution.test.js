import { describe, test, expect, beforeAll, afterAll } from '@jest/globals';
import { compressFile, decompressFile, generateUniqueFileName } from './main.js';
import { writeFile, readFile, unlink, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';

const TEST_DIR = './test-files';
const SOURCE_FILE = join(TEST_DIR, 'test-source.txt');
const TEST_CONTENT = 'Це тестовий контент для перевірки функцій компресії та розпакування файлів.';

describe('File Compression and Decompression', () => {
  // Підготовка тестового середовища
  beforeAll(async () => {
    // Створюємо директорію для тестових файлів
    if (!existsSync(TEST_DIR)) {
      await mkdir(TEST_DIR, { recursive: true });
    }
    // Створюємо тестовий файл
    await writeFile(SOURCE_FILE, TEST_CONTENT, 'utf-8');
  });

  // Очищення після тестів
  afterAll(async () => {
    // Видаляємо тестові файли (опціонально)
    // Розкоментуйте, якщо потрібно очистити після тестів
    // const files = await readdir(TEST_DIR);
    // for (const file of files) {
    //   await unlink(join(TEST_DIR, file));
    // }
    // await rmdir(TEST_DIR);
  });

  describe('compressFile', () => {
    test('повинна компресувати файл і повернути шлях до компресованого файлу', async () => {
      const compressedPath = await compressFile(SOURCE_FILE);
      
      expect(compressedPath).toBeTruthy();
      expect(compressedPath).toMatch(/\.gz$/);
      expect(existsSync(compressedPath)).toBe(true);
    });

    test('повинна створювати унікальне ім\'я, якщо файл вже існує', async () => {
      const firstCompressed = await compressFile(SOURCE_FILE);
      const secondCompressed = await compressFile(SOURCE_FILE);
      
      expect(firstCompressed).not.toBe(secondCompressed);
      expect(existsSync(firstCompressed)).toBe(true);
      expect(existsSync(secondCompressed)).toBe(true);
    });

    test('повинна викидати помилку для неіснуючого файлу', async () => {
      await expect(compressFile('./non-existent-file.txt'))
        .rejects
        .toThrow(/Неможливо прочитати файл/);
    });
  });

  describe('decompressFile', () => {
    test('повинна розпаковувати компресований файл', async () => {
      // Спочатку компресуємо файл
      const compressedPath = await compressFile(SOURCE_FILE);
      
      // Потім розпаковуємо його
      const decompressedPath = await decompressFile(
        compressedPath, 
        join(TEST_DIR, 'decompressed.txt')
      );
      
      expect(existsSync(decompressedPath)).toBe(true);
      
      // Перевіряємо, що контент збережено
      const content = await readFile(decompressedPath, 'utf-8');
      expect(content).toBe(TEST_CONTENT);
    });

    test('повинна створювати унікальне ім\'я для розпакованого файлу', async () => {
      const compressedPath = await compressFile(SOURCE_FILE);
      const destPath = join(TEST_DIR, 'output.txt');
      
      const firstDecompressed = await decompressFile(compressedPath, destPath);
      const secondDecompressed = await decompressFile(compressedPath, destPath);
      
      expect(firstDecompressed).not.toBe(secondDecompressed);
      expect(existsSync(firstDecompressed)).toBe(true);
      expect(existsSync(secondDecompressed)).toBe(true);
    });

    test('повинна викидати помилку для неіснуючого компресованого файлу', async () => {
      await expect(
        decompressFile('./non-existent.gz', './output.txt')
      ).rejects.toThrow(/Неможливо прочитати компресований файл/);
    });
  });

  describe('generateUniqueFileName', () => {
    test('повинна повертати оригінальний шлях, якщо файл не існує', async () => {
      const uniquePath = await generateUniqueFileName(
        join(TEST_DIR, 'non-existent-unique.txt')
      );
      expect(uniquePath).toBe(join(TEST_DIR, 'non-existent-unique.txt'));
    });

    test('повинна додавати номер до імені, якщо файл існує', async () => {
      const testFile = join(TEST_DIR, 'existing-file.txt');
      await writeFile(testFile, 'test');
      
      const uniquePath = await generateUniqueFileName(testFile);
      expect(uniquePath).toMatch(/_\d+\.txt$/);
    });
  });

  describe('Integration test', () => {
    test('повинна правильно компресувати та розпаковувати файл з великим вмістом', async () => {
      // Створюємо файл з більшим вмістом
      const largeContent = TEST_CONTENT.repeat(1000);
      const largeFile = join(TEST_DIR, 'large-file.txt');
      await writeFile(largeFile, largeContent, 'utf-8');
      
      // Компресуємо
      const compressedPath = await compressFile(largeFile);
      
      // Розпаковуємо
      const decompressedPath = await decompressFile(
        compressedPath,
        join(TEST_DIR, 'large-decompressed.txt')
      );
      
      // Перевіряємо контент
      const decompressedContent = await readFile(decompressedPath, 'utf-8');
      expect(decompressedContent).toBe(largeContent);
      
      // Очищуємо
      await unlink(largeFile);
    });
  });
});
