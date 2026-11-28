# VK Dating Assistant

Локальное браузерное расширение для анализа анкет, обучения персональной модели предпочтений и поддержки осознанного знакомства.

Текущий статус: bootstrap / Sprint 0–1. Это начальный каркас, а не готовый авто-лайкер. DOM-селекторы VK пока намеренно не зафиксированы: их нужно проверить на актуальном интерфейсе перед разрешением любых действий.

## Стек

- TypeScript, React, Vite, Chrome Extension Manifest V3
- ONNX Runtime Web (подключается после benchmark энкодеров)
- IndexedDB через idb
- Vitest для unit-тестов

## Быстрый старт

Требуется Node.js 20+.

    npm install
    npm run dev

Сборка расширения:

    npm run typecheck
    npm test
    npm run build

Затем откройте chrome://extensions, включите Developer mode и загрузите каталог dist через Load unpacked.

## Текущая реализация

- MV3 manifest, service worker и Side Panel.
- Content Script с изолированным VK DOM adapter.
- Версионируемая схема IndexedDB.
- Базовый prototype scorer с отдельной оценкой confidence.
- Чистая state machine авто-лайкера без привязки к DOM.
- Unit-тесты scoring и state machine.
- CI: typecheck, unit-тесты и production build.

## Важные ограничения

- Никаких запросов к внутренним API VK.
- Не обходить CAPTCHA, антибот-проверки или ограничения платформы. При их появлении автоматический режим должен останавливаться.
- Не отправлять сообщения автоматически.
- Не хранить исходные фотографии без отдельной необходимости и явного решения. На старте сохраняются признаки/эмбеддинги и метаданные.
- В текущем bootstrap DOM adapter возвращает unsupported-layout, пока селекторы не будут проверены на реальном интерфейсе.

## Документация

- docs/ARCHITECTURE.md
- docs/ROADMAP.md
- docs/VK_DOM_ADAPTER.md
