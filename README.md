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

## Cloudflare Pages (продакшн: vsho.aide.one)
Проект `vsho-landing`, build output: `public`, функції: `functions/`.
DNS aide.one — у NameSilo: CNAME `vsho` → `vsho-landing.pages.dev`.

## Meta Pixel / Conversions API
Pixel ID у `public/index.html`. Подія `Lead` після успішної реєстрації: браузер (`fbq`) + сервер (`functions/api/lead.js`), дедуп по `event_id`.
Токен CAPI — лише в Cloudflare: Settings → Variables and Secrets → `FB_CAPI_TOKEN` (Secret). Опційно `FB_TEST_EVENT_CODE` для тестів.
