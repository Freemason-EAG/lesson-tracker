import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataPath = path.join(__dirname, 'data.json');

// Элементы интерфейса
const totalLessonsInput = document.getElementById('totalLessons');
const completedLessonsInput = document.getElementById('completedLessons');
const endDateInput = document.getElementById('endDate');
const calculateBtn = document.getElementById('calculateBtn');
const progressBar = document.getElementById('progressBar');
const dailyGoalP = document.getElementById('dailyGoal');
const todayGoalP = document.getElementById('todayGoal');

// === ФУНКЦИИ ===

// Загрузка сохранённых данных
function loadData() {
  if (fs.existsSync(dataPath)) {
    const raw = fs.readFileSync(dataPath, 'utf-8');
    if (raw) {
      const data = JSON.parse(raw);
      totalLessonsInput.value = data.totalLessons || 0;
      completedLessonsInput.value = data.completedLessons || 0;
      endDateInput.value = data.endDate || '';
    }
  }
}

// Сохранение данных
function saveData(total, completed, endDate) {
  const data = { totalLessons: total, completedLessons: completed, endDate };
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2), 'utf-8');
}

// Расчёт прогресса
function calculateProgress(showNotification = true) {
  const total = Number(totalLessonsInput.value);
  const completed = Number(completedLessonsInput.value);
  const endDate = endDateInput.value;

  if (!total || !endDate) {
    progressBar.style.width = `0%`;
    progressBar.textContent = `0%`;
    dailyGoalP.textContent = 'Укажите данные выше';
    todayGoalP.textContent = '';
    return;
  }

  saveData(total, completed, endDate);

  const today = new Date();
  const end = new Date(endDate);
  const remainingDays = Math.ceil((end - today) / (1000 * 60 * 60 * 24));

  const remainingLessons = total - completed;
  const dailyGoal = remainingDays > 0 ? Math.ceil(remainingLessons / remainingDays) : remainingLessons;

  const progressPercent = Math.min(100, Math.round((completed / total) * 100));
  progressBar.style.width = `${progressPercent}%`;
  progressBar.textContent = `${progressPercent}%`;

  dailyGoalP.textContent = `Уроков в день, чтобы уложиться: ${dailyGoal}`;
  todayGoalP.textContent = remainingDays <= 0
    ? `Сегодня нужно пройти все оставшиеся уроки: ${remainingLessons}`
    : `Сегодня желательно пройти: ${dailyGoal}`;

  // Напоминание (если разрешено)
  if (showNotification && Notification.permission === 'granted') {
    new Notification('Lesson Tracker', {
      body: `Сегодня нужно пройти ${dailyGoal} уроков, чтобы уложиться в срок!`,
    });
  }
}

// === ОБРАБОТЧИКИ ===

// Кнопка (оставляем на всякий случай)
calculateBtn.addEventListener('click', () => calculateProgress());

// Автопересчёт при изменении данных
[totalLessonsInput, completedLessonsInput, endDateInput].forEach(input => {
  input.addEventListener('input', () => calculateProgress(false));
});

// Запрашиваем разрешение на уведомления
if (Notification.permission !== 'granted') {
  Notification.requestPermission().then(permission => {
    if (permission === 'granted') {
      calculateProgress(false); // тихий расчёт при старте
    }
  });
} else {
  calculateProgress(false);
}

// Загружаем сохранённые данные при запуске
loadData();
calculateProgress(false);
