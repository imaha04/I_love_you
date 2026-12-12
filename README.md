# Иманжан & Адалят — private invitation

Одностраничное персональное приглашение на 09.09.2026. Проект собран на React, Vite/Vinext, Tailwind CSS, Framer Motion и Lucide React.

## Установка и запуск

Нужен Node.js 22.13 или новее.

```bash
npm install
npm run dev
```

После запуска откройте адрес, который появится в терминале (обычно `http://localhost:3000`).

## Где менять данные

Весь текст, имена, даты, адрес, ссылки, музыка и список фотографий находятся в одном файле:

`src/data/content.js`

- Имена: `content.couple`
- Основная дата: `date`, `dateSpaced`, `dateLong`
- Время: `time`
- Точное время для таймера: `countdownTarget` в ISO-формате, например `2026-09-09T19:00:00+05:00`
- События истории: `timeline`
- Тексты приглашения: `invitation`
- Вопрос и кнопки на финальном фото: `response`. Текст после «Да»: `final.title`.
- Место и адрес: `location.name` и `location.address`
- Ссылки на карты: `location.mapsUrl` и `location.appleMapsUrl`
- SEO-текст и обложка: `seo`

Если ссылки на карты пока оставлены как `[MAPS_URL]`, кнопка автоматически откроет поиск по названию места и адресу.

## Как заменить фотографии

1. Поместите оптимизированные изображения в `public/images`.
2. В `src/data/content.js` замените пути в объекте `images`.
3. Сохраняйте реальные `width` и `height` — это предотвращает скачки верстки.
4. Для быстрой загрузки рекомендуется подготовить AVIF и WebP в двух размерах и указать их в `avifSrcSet` и `webpSrcSet`.

Основные оптимизированные файлы сейчас:

- `couple-hero-*` — обложка
- `story-*` — фотографии для timeline
- `gallery-*` — фотографии для галереи
- `couple-final-*` — финальный экран
- `og.jpg` — Open Graph preview 1200×630

Порядок, подписи, кадрирование и пропорции галереи меняются в `content.gallery.items`.

## Как добавить музыку

Поместите композицию по адресу:

`public/music/song.mp3`

Либо измените `content.music.src`. При открытии сайта музыка запускается, если браузер разрешает автовоспроизведение со звуком. Если браузеру требуется нажатие, используйте кнопку «Включить музыку» в левом нижнем углу. Эта же кнопка выключает музыку и включает её снова.

## Ответы в Telegram

Финальный экран отправляет первое «Нет» и последующее «Да», если гость меняет ответ. Повторные нажатия «Нет» увеличивают кнопку «Да» в пределах экрана. Уведомления содержат только выбранный ответ и название приглашения.

1. Создайте бота через [@BotFather](https://t.me/BotFather) и сохраните токен. Откройте диалог со своим ботом и нажмите **Start** или отправьте `/start`.
2. Узнайте числовой ID своего чата через [Telegram Bot API](https://core.telegram.org/bots/api#getupdates). Для нового бота можно выполнить в PowerShell:

   ```powershell
   $botSecret = Read-Host 'Токен бота' -AsSecureString
   $botToken = [pscredential]::new('telegram', $botSecret).GetNetworkCredential().Password
   try {
     (Invoke-RestMethod -Uri "https://api.telegram.org/bot$botToken/getUpdates").result |
       ForEach-Object { $_.message.chat } |
       Where-Object { $_.type -eq 'private' } |
       Select-Object id, username
   } catch {
     Write-Warning 'Не удалось получить обновления от Telegram.'
   } finally {
     Remove-Variable botToken, botSecret
   }
   ```

3. Задайте `TELEGRAM_BOT_TOKEN` и `TELEGRAM_CHAT_ID` в настройках окружения хостинга. Для Netlify используйте [переменные окружения со scope Functions](https://docs.netlify.com/build/functions/environment-variables/) и запустите повторный деплой. Для ChatGPT Sites задайте их в переменных окружения опубликованного сайта как секреты. Для локального запуска через Wrangler можно использовать игнорируемый `.dev.vars` с этими переменными.
4. Откройте опубликованное приглашение, нажмите «Да» и проверьте, что сообщение пришло в чат с ботом.

Пока переменные не заданы, интерфейс покажет ошибку доставки. Не добавляйте реальные значения в репозиторий, `content.js` или `netlify.toml`.

## Production build

```bash
npm run build
```

Локальная проверка production-версии:

```bash
npm run start
```

## Структура

```text
src/
  assets/images/
  components/
    Hero/
    Intro/
    Timeline/
    Gallery/
    Interlude/
    Invitation/
    Countdown/
    Location/
    DressCode/
    FinalSection/
    MusicPlayer/
    Preloader/
    CustomCursor/
    SiteExperience/
    ui/
  data/content.js
public/
  images/
  music/
```

Нижние фотографии загружаются лениво, первый экран использует preload, размеры изображений зарезервированы, а Framer Motion подключён через `LazyMotion` с лёгким набором `domAnimation`.
