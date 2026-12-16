# САХА — Дух Севера | Discord Activity starter

В проект включены:
- адаптивная страница в северной эстетике;
- загруженная вами музыка `public/assets/yakut-welcome.mp3`;
- интеграция `@discord/embedded-app-sdk` и ожидание `discordSdk.ready()`;
- отображение числа участников Activity (если Discord разрешает команду в данном контексте);
- готовая конфигурация для Netlify.

## ВАЖНО: это проект для публикации и подключения, а не уже зарегистрированная Activity
Для запуска в Discord нужно создать Discord Application, получить Application ID (Client ID), настроить URL Mapping и включить Activities в Developer Portal. Без вашего Client ID нельзя привязать проект к вашему Discord-приложению.

## Быстрый запуск на Netlify
1. Создайте репозиторий на GitHub и загрузите туда содержимое этой папки.
2. На https://app.netlify.com/ выберите Add new site -> Import an existing project.
3. Подключите репозиторий. Build command: `npm run build`; Publish directory: `dist`.
4. В настройках сайта Netlify -> Environment variables добавьте:
   `VITE_DISCORD_CLIENT_ID` = ваш Application ID из Discord Developer Portal.
5. Перезапустите deploy. Netlify выдаст HTTPS URL.

Можно также запустить локально:
- Установите Node.js LTS.
- Скопируйте `.env.example` в `.env` и впишите Client ID.
- Выполните `npm install`, затем `npm run dev`.

## Настройка Discord
1. Откройте https://discord.com/developers/applications и создайте Application.
2. В разделе General Information скопируйте Application ID.
3. В разделе Activities настройте URL Mappings:
   PREFIX: `/`
   TARGET: ваш Netlify hostname (без `https://`, например `your-app.netlify.app`).
4. Включите Activities и настройте Entry Point/Activity launch в соответствии с актуальным интерфейсом Developer Portal.
5. Установите/запустите приложение в тестовом сервере и проверьте в Discord Desktop.

## Музыка и автозапуск
Браузер Discord может не разрешить автоматическое воспроизведение звука до первого действия пользователя. Поэтому музыка включается после нажатия «ВОЙТИ В МИР САХА» или кнопки ♫. Каждый участник управляет воспроизведением на своём устройстве.

## Ограничения
- Участники видят интерфейс Activity, когда сами открыли/подключились к ней.
- Статический фронтенд не синхронизирует состояние плеера между участниками.
- Не помещайте Discord Client Secret или Bot Token во frontend/репозиторий.
- Для полноценной авторизации OAuth и серверных функций потребуется отдельный backend; текущая заготовка не запрашивает OAuth-профиль пользователя.
