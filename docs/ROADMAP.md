# Backlog разработки

## Sprint 0 — Bootstrap
- [x] Репозиторий и базовая структура
- [x] Manifest V3, Service Worker, Side Panel
- [x] TypeScript/Vite/React
- [x] CI workflow
- [ ] Зафиксировать поддерживаемые URL VK Dating
- [ ] Получить проверенную DOM-структуру карточки в тестовом аккаунте

## Sprint 1 — DOM и storage
- [x] Контракт PageInspection
- [x] Изолированный DOM Adapter
- [x] IndexedDB schema v1
- [ ] Проверенные селекторы карточки и основного фото
- [ ] Проверенные поля анкеты и правила нормализации
- [ ] Fingerprint карточки без распознавания личности
- [ ] Mutation observer с контролем лишних обновлений
- [ ] Repositories для сохранения, выборки и удаления данных

## Sprint 2 — ML
- [x] Prototype scorer
- [x] Разделение score и confidence
- [x] Минимальный порог количества позитивных примеров
- [ ] Benchmark MobileCLIP vs SigLIP на целевом компьютере
- [ ] ONNX Runtime Web + WebGPU/WASM fallback
- [ ] Image preprocessing и embedding cache
- [ ] Multi-centroid model
- [ ] Калибровка на отложенной выборке пользователя

## Sprint 3 — Auto-Liker
- [x] Чистая state machine
- [ ] Session policy и дневные лимиты
- [ ] Проверенный видимый Action Adapter
- [ ] Проверка fingerprint перед кликом
- [ ] Подтверждение результата действия
- [ ] Kill Switch и отмена pending actions
- [ ] Review queue
- [ ] CAPTCHA/unsupported-layout/error pause
- [ ] E2E на mock feed

## Sprint 4 — Dating workflow
- [ ] Профили, заметки и метки
- [ ] Ручной импорт/экспорт/удаление данных
- [ ] Генератор черновиков сообщений
- [ ] Ручная фиксация взаимного лайка и начала общения
- [ ] Dating outcomes и обратная связь пользователя

## v0.2 — Profile intelligence
- [ ] VLM tagging с JSON schema и cache
- [ ] Извлечение интересов и образа жизни с указанием источников
- [ ] Гипотезы совместимости с confidence
- [ ] Анализ коммуникации только по тексту, предоставленному пользователем

## v1.0 — Outcome-based compatibility
- [ ] Profile Compatibility Model
- [ ] Interaction Model
- [ ] Обучение на подтверждённых результатах знакомств
- [ ] Offline evaluation и отчёт качества модели
