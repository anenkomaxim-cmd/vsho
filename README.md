# VSHO — лендинг вебінару «Можливості ВШО» (22.12, 15:00 Київ)

Статичний сайт (HTML/CSS/JS, без збірки) для Cloudflare Pages.

- `public/` — сайт: `index.html`, `styles.css`, `app.js`, `config.js`
- `public/config.js` — `ENDPOINT` (URL Google Apps Script web app) і дедлайн реєстрації
- `apps-script/Code.gs` — приймач заявок, пише в Google Таблицю

## Підключення таблиці
1. Відкрити таблицю → Розширення → Apps Script, вставити `apps-script/Code.gs`.
2. Запустити функцію `setup` (надати доступ).
3. Розгорнути → Нове розгортання → Веб-застосунок; Виконувати як: Я; Доступ: Усі.
4. URL `/exec` вписати в `config.js` → `ENDPOINT`.

## Деплой
Cloudflare Workers (static assets, `wrangler.jsonc`) → Connect to Git → цей репозиторій; deploy command: `npx wrangler deploy`.
Custom domain: `vsho.aide.one`.
