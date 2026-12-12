# VSHO — лендинг вебінару «Можливості ВШО» (22.12, 15:00 Київ)

Статичний сайт (HTML/CSS/JS, без збірки) для Cloudflare Pages.

- `index.html`, `styles.css`, `app.js` — сторінка і форма реєстрації
- `config.js` — `ENDPOINT` (URL Google Apps Script web app) і дедлайн реєстрації
- `apps-script/Code.gs` — приймач заявок, пише в Google Таблицю

## Підключення таблиці
1. Відкрити таблицю → Розширення → Apps Script, вставити `apps-script/Code.gs`.
2. Запустити функцію `setup` (надати доступ).
3. Розгорнути → Нове розгортання → Веб-застосунок; Виконувати як: Я; Доступ: Усі.
4. URL `/exec` вписати в `config.js` → `ENDPOINT`.

## Деплой
Cloudflare Pages → Connect to Git → цей репозиторій, framework: None, build command порожній, output: `/`.
Custom domain: `vsho.aide.one`.
