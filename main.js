console.log('#58. JavaScript homework example file');

import { createReadStream, createWriteStream } from 'fs';
import { access, constants } from 'fs/promises';
import { createGzip, createGunzip } from 'zlib';
import { pipeline } from 'stream/promises';
import { basename, dirname, extname, join } from 'path';

/*
 *
 * #1
 *
 * Технічне завдання для розробки функції "compressFile"
 *
 * Задача:
 * Розробити асинхронну функцію, що використовує алгоритм Gzip для компресії заданого файлу.
 * Функція має генерувати унікальне ім'я для компресованого файлу, якщо файл з таким іменем вже існує,
 * та забезпечувати високий рівень надійності та безпеки процесу компресії.
 *
 * Функціональні вимоги:
 * 1. Вхідні параметри:
 *    - `filePath`: Шлях до файлу, який потрібно компресувати.
 *
 * 2. Вихідні дані:
 *    - Функція повертає шлях до компресованого файлу як рядок.
 *
 * 3. Унікальність:
 *    - Перевірка наявності існуючих файлів з таким самим іменем і створення унікального імені файлу
 *      шляхом додавання номера до існуючого імені, якщо необхідно.
 *
 * 4. Обробка помилок:
 *    - Функція має ідентифікувати та коректно обробляти помилки читання, запису та доступу до файлів.
 *    - В разі помилок, функція має повертати відповідні повідомлення про помилку або коди помилок,
 *      що дозволяють користувачеві або іншим частинам програми адекватно реагувати на такі ситуації.
 *
 * Технічні вимоги:
 * - Використання сучасних можливостей JavaScript (ES6+), включаючи асинхронні функції, стрімове API Node.js, та ESM
 *   для легкої інтеграції та тестування.
 * - Функція має бути написана таким чином, щоб її можна було експортувати та використовувати в інших частинах програми
 *   або тестових сценаріях.
 * - Забезпечення документації коду з описом параметрів, процесу роботи, виключень, які можуть бути сгенеровані,
 *   та прикладами використання.
 * - Підготовка функції для можливості легкого мокування та тестування за допомогою JEST.
 *
 */

/**
 * Генерує унікальне ім'я файлу, додаючи номер до імені, якщо файл вже існує
 * 
 * @param {string} filePath - Базовий шлях до файлу
 * @returns {Promise<string>} - Унікальний шлях до файлу
 * 
 * @example
 * // Якщо file.txt.gz існує, поверне file_1.txt.gz
 * const uniquePath = await generateUniqueFileName('./file.txt.gz');
 */
async function generateUniqueFileName(filePath) {
  let counter = 0;
  let uniquePath = filePath;
  
  // Перевіряємо, чи існує файл
  while (true) {
    try {
      await access(uniquePath, constants.F_OK);
      // Файл існує, генеруємо нове ім'я
      counter++;
      const dir = dirname(filePath);
      const ext = extname(filePath);
      const name = basename(filePath, ext);
      uniquePath = join(dir, `${name}_${counter}${ext}`);
    } catch (error) {
      // Файл не існує, можемо використати це ім'я
      break;
    }
  }
  
  return uniquePath;
}

/**
 * Компресує файл за допомогою алгоритму Gzip
 * 
 * @param {string} filePath - Шлях до файлу, який потрібно компресувати
 * @returns {Promise<string>} - Шлях до компресованого файлу
 * @throws {Error} - Викидає помилку, якщо файл не існує або виникла помилка під час компресії
 * 
 * @example
 * try {
 *   const compressedPath = await compressFile('./files/source.txt');
 *   console.log('Файл компресовано:', compressedPath);
 * } catch (error) {
 *   console.error('Помилка компресії:', error.message);
 * }
 */
async function compressFile(filePath) {
  try {
    // Перевіряємо, чи існує вихідний файл
    await access(filePath, constants.R_OK);
  } catch (error) {
    throw new Error(`Неможливо прочитати файл: ${filePath}. Переконайтеся, що файл існує та доступний для читання.`);
  }

  // Формуємо шлях для компресованого файлу
  const compressedFilePath = `${filePath}.gz`;
  
  // Генеруємо унікальне ім'я, якщо файл вже існує
  const uniqueCompressedPath = await generateUniqueFileName(compressedFilePath);

  try {
    // Створюємо потоки для читання, компресії та запису
    const readStream = createReadStream(filePath);
    const gzip = createGzip();
    const writeStream = createWriteStream(uniqueCompressedPath);

    // Виконуємо компресію за допомогою pipeline
    await pipeline(readStream, gzip, writeStream);

    return uniqueCompressedPath;
  } catch (error) {
    throw new Error(`Помилка під час компресії файлу ${filePath}: ${error.message}`);
  }
}

/*
 *
 * #2
 *
 * Технічне завдання для розробки функції "decompressFile"
 *
 * Задача:
 * Розробити асинхронну функцію, яка використовує алгоритм Gzip для розпакування заданого компресованого файлу у вказане місце збереження. Функція має генерувати унікальне ім'я для розпакованого файлу, якщо файл з таким іменем вже існує, та забезпечувати високий рівень надійності та безпеки процесу розпакування.
 *
 * Функціональні вимоги:
 * 1. Вхідні параметри:
 *  - `compressedFilePath`: Шлях до компресованого файлу, який потрібно розпакувати.
 *  - `destinationFilePath`: Шлях, де буде збережено розпакований файл.
 *
 * 2. Вихідні дані:
 *  - Функція повертає шлях до розпакованого файлу як рядок.
 *
 * 3. Унікальність:
 *  - Перевірка наявності існуючих файлів з таким самим іменем і створення унікального імені файлу шляхом додавання номера до існуючого імені, якщо необхідно.
 *
 * 4. Обробка помилок:
 *  - Функція має ідентифікувати та коректно обробляти помилки читання, запису та доступу до файлів.
 *  - В разі помилок, функція має повертати відповідні повідомлення про помилку або коди помилок,
 *    що дозволяють користувачеві або іншим частинам програми адекватно реагувати на такі ситуації.
 *
 * Технічні вимоги:
 * - Використання сучасних можливостей JavaScript (ES6+), включаючи асинхронні функції, стрімове API Node.js, та ESM для легкої інтеграції та тестування.
 * - Функція має бути написана таким чином, щоб її можна було експортувати та використовувати в інших частинах програми або тестових сценаріях.
 * - Забезпечення документації коду з описом параметрів, процесу роботи, виключень, які можуть бути сгенеровані, та прикладами використання.
 * - Підготовка функції для можливості легкого мокування та тестування за допомогою JEST.
 *
 */

/**
 * Розпаковує компресований Gzip файл у вказане місце
 * 
 * @param {string} compressedFilePath - Шлях до компресованого файлу
 * @param {string} destinationFilePath - Шлях, де буде збережено розпакований файл
 * @returns {Promise<string>} - Шлях до розпакованого файлу
 * @throws {Error} - Викидає помилку, якщо компресований файл не існує або виникла помилка під час розпакування
 * 
 * @example
 * try {
 *   const decompressedPath = await decompressFile('./files/source.txt.gz', './files/source_decompressed.txt');
 *   console.log('Файл розпаковано:', decompressedPath);
 * } catch (error) {
 *   console.error('Помилка розпакування:', error.message);
 * }
 */
async function decompressFile(compressedFilePath, destinationFilePath) {
  try {
    // Перевіряємо, чи існує компресований файл
    await access(compressedFilePath, constants.R_OK);
  } catch (error) {
    throw new Error(`Неможливо прочитати компресований файл: ${compressedFilePath}. Переконайтеся, що файл існує та доступний для читання.`);
  }

  // Генеруємо унікальне ім'я для розпакованого файлу
  const uniqueDestinationPath = await generateUniqueFileName(destinationFilePath);

  try {
    // Створюємо потоки для читання, розпакування та запису
    const readStream = createReadStream(compressedFilePath);
    const gunzip = createGunzip();
    const writeStream = createWriteStream(uniqueDestinationPath);

    // Виконуємо розпакування за допомогою pipeline
    await pipeline(readStream, gunzip, writeStream);

    return uniqueDestinationPath;
  } catch (error) {
    throw new Error(`Помилка під час розпакування файлу ${compressedFilePath}: ${error.message}`);
  }
}

// ! Перевірка роботи функцій стиснення та розпакування файлів
// async function performCompressionAndDecompression() {
//   try {
//     const compressedResult = await compressFile('./files/source.txt')
//     console.log(compressedResult)
//     const decompressedResult = await decompressFile(compressedResult, './files/source_decompressed.txt')
//     console.log(decompressedResult)
//   } catch (error) {
//     console.error('Error during compression or decompression:', error)
//   }
// }
// performCompressionAndDecompression()

export { compressFile, decompressFile, generateUniqueFileName };
