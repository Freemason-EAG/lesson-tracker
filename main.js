import { app, BrowserWindow } from 'electron';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Чтобы работать с __dirname в ES-модулях
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    resizable: true,
    webPreferences: {
      nodeIntegration: true, // чтобы renderer.js мог использовать Node.js модули
      contextIsolation: false, // отключаем изоляцию для упрощения доступа к Node API
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'index.html'));

  // Опционально: открыть DevTools для отладки
  // mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Ждём, пока Electron полностью загрузится
app.whenReady().then(createWindow);

// Закрытие всех окон → выход из приложения
app.on('window-all-closed', () => {
  // На macOS приложения обычно остаются активными
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// В macOS открыть новое окно при клике на иконку приложения
app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});