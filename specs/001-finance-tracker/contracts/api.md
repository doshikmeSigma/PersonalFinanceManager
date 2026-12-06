# Контракт API

Базовый префикс: /api
Аутентификация: заголовок Authorization: Bearer <token>
Все суммы в JSON — целые числа в минорных единицах валюты.

## Конверт ответа

Успех: `{ "data": <полезная нагрузка> }`

Ошибка: `{ "error": { "code", "message", "details" } }`

В режиме development дополнительно возвращается поле stack.

## Коды ошибок

| HTTP | code | Ситуация |
|---|---|---|
| 400 | BAD_REQUEST | нарушение схемы валидации, некорректная ссылка на сущность |
| 401 | UNAUTHORIZED | нет токена, истёк, неверные учётные данные |
| 403 | FORBIDDEN | зарезервирован для ролевой модели |
| 404 | NOT_FOUND | ресурс или маршрут не найден |
| 409 | CONFLICT | конфликт уникальности или состояния |
| 413 | PAYLOAD_TOO_LARGE | превышен размер тела или файла |
| 500 | INTERNAL_ERROR | необработанное исключение |

## Эндпоинты

| Метод | Путь | Назначение | Требование | Статус |
|---|---|---|---|---|
| GET | /health | проверка живости | NFR-005 | готово |
| POST | /auth/register | регистрация | US-01 | готово |
| POST | /auth/login | вход, выдача токена | FR-016 | готово |
| GET | /auth/me | восстановление сессии | FR-020 | готово |
| GET | /settings | чтение настроек | FR-002, FR-017, FR-018 | готово |
| PATCH | /settings | изменение настроек и фильтров | FR-019 | готово |
| GET | /accounts | список счетов с балансом | FR-024 | готово |
| POST | /accounts | создание счёта | FR-024 | готово |
| PATCH | /accounts/:id | изменение счёта, архивирование | FR-024 | готово |
| DELETE | /accounts/:id | удаление счёта | FR-024, BR-005 | готово |
| GET | /categories | список категорий | FR-009 | готово |
| POST | /categories | создание категории | FR-009 | готово |
| PATCH | /categories/:id | изменение категории | FR-009 | готово |
| DELETE | /categories/:id | удаление категории | FR-009, BR-005 | готово |
| GET | /transactions | список с фильтрами, поиском, пагинацией | FR-006, FR-007, FR-023 | готово |
| POST | /transactions | создание операции | FR-008, BR-001 | готово |
| PATCH | /transactions/:id | изменение операции | FR-008 | готово |
| DELETE | /transactions/:id | удаление операции | FR-008 | готово |
| POST | /transfers | перевод между счетами | FR-025, BR-003 | готово |
| GET | /budgets | лимиты с прогрессом и состоянием | FR-010, FR-011, FR-012 | готово |
| POST | /budgets | установка лимита | FR-010, BR-012 | готово |
| PATCH | /budgets/:id | изменение суммы или валюты лимита | FR-010 | готово |
| DELETE | /budgets/:id | снятие лимита | FR-010 | готово |
| GET | /fx/rates | список курсов валют | FR-001 | готово |
| PUT | /fx/rates | установка курса на дату | FR-001, BR-007 | готово |
| GET | /stats/summary | агрегаты для диаграмм | FR-003, FR-004 | готово |
| GET | /stats/forecast | прогноз на следующий месяц | FR-014, BR-008 | готово |
| POST | /import/csv | импорт операций | FR-013 | готово |
| GET | /export/csv | экспорт отфильтрованных операций | FR-026 | готово |
| GET | /reports | сохранённые отчёты | FR-021 | готово |
| POST | /reports | сохранение отчёта | FR-021 | готово |
| GET | /reports/:id | параметры отчёта | FR-021 | готово |
| GET | /reports/:id/run | пересчёт отчёта по актуальным данным | FR-021 | готово |
| DELETE | /reports/:id | удаление отчёта | FR-021 | готово |
| GET | /recurring | шаблоны регулярных платежей | FR-022 | готово |
| POST | /recurring | создание шаблона | FR-022 | готово |
| PATCH | /recurring/:id | изменение шаблона | FR-022 | готово |
| DELETE | /recurring/:id | удаление шаблона | FR-022 | готово |
| POST | /recurring/:id/apply | применение шаблона | FR-022 | готово |
| POST | /recurring/apply-due | применение всех наступивших шаблонов | FR-022 | готово |

## Авторизация

### POST /auth/register

Запрос: `{ "email": "ivan@mail.ru", "password": "superpass123", "name": "Ivan" }`

Ответ 201: `{ "data": { "id": 1, "email": "ivan@mail.ru", "name": "Ivan", "created_at": "...", "updated_at": "..." } }`

Ответ 409: `{ "error": { "code": "CONFLICT", "message": "Пользователь с таким email уже зарегистрирован" } }`

### POST /auth/login

Запрос: `{ "email": "ivan@mail.ru", "password": "superpass123" }`

Ответ 200: `{ "data": { "token": "eyJ...", "user": { "id": 1, "email": "ivan@mail.ru", "name": "Ivan" } } }`

Ответ 401: `{ "error": { "code": "UNAUTHORIZED", "message": "Неверный email или пароль" } }`

### GET /auth/me

Ответ 200 — публичный объект пользователя. Ответ 401 при отсутствии,
повреждении или истечении токена.

## Настройки

### GET /settings

`{ "data": { "base_currency": "RUB", "theme": "light", "filters": null, "updated_at": "..." } }`

### PATCH /settings

Запрос, все поля необязательны:
`{ "base_currency": "USD", "theme": "dark", "filters": { "type": "expense", "from": "2026-11-01", "to": "2026-11-30" } }`

`filters: null` очищает сохранённые фильтры. Отсутствие поля не изменяет его.
Пустой объект отклоняется с 400.

## Счета

Параметр GET: `include_archived=true|false`.

Объект счёта:
`{ "id": 1, "user_id": 1, "name": "Карта", "currency": "RUB", "kind": "card", "initial_balance": 150000, "archived": false, "balance": 7985010, "created_at": "...", "updated_at": "..." }`

`balance` вычисляется: начальный остаток плюс доходы минус расходы
плюс входящие переводы минус исходящие.

POST: `{ "name": "Карта", "currency": "RUB", "kind": "card", "initial_balance": 150000 }`

`kind`: cash, card, savings. Значения по умолчанию: RUB, card, 0.
PATCH принимает те же поля и `archived: true|false`.
DELETE возвращает 204, при наличии операций — 409.

## Категории

Параметр GET: `type=income|expense`.

Объект категории:
`{ "id": 3, "user_id": 1, "name": "Продукты", "type": "expense", "color": "#ef4444", "icon": null, "created_at": "...", "updated_at": "..." }`

POST: `{ "name": "Продукты", "type": "expense", "color": "#ef4444", "icon": "cart" }`

Цвет по умолчанию #6b7280, формат #RRGGBB.
Уникальность в рамках пользователя по паре название и тип.
DELETE возвращает 204, при наличии операций — 409.

## Операции

### GET /transactions

Параметры: from, to, type, category_id, account_id, q, page, limit.
Сортировка: date DESC, id DESC.
Фильтр по счёту учитывает и источник, и получателя перевода.
Поиск q охватывает название, комментарий, название категории и сумму
в отображаемом виде, регистр не учитывается, включая кириллицу.

Ответ 200:
`{ "data": { "items": [ { "id": 12, "date": "2026-11-26", "type": "expense", "amount": 125000, "currency": "RUB", "title": "Пятёрочка", "comment": null, "category": { "id": 3, "name": "Продукты", "color": "#ef4444" }, "account": { "id": 1, "name": "Карта" }, "target_account": null, "created_at": "...", "updated_at": "..." } ], "total": 148, "page": 1, "limit": 20 } }`

### POST /transactions

Запрос:
`{ "date": "2026-11-26", "type": "expense", "amount": 125000, "account_id": 1, "category_id": 3, "title": "Пятёрочка", "comment": "продукты на неделю" }`

`type`: income или expense. Валюта не передаётся, наследуется от счёта.
Тип операции должен совпадать с типом категории. Ответ 201 — созданный объект.

### PATCH /transactions/:id

Принимает date, type, amount, account_id, category_id, title, comment.
Проверяется результирующее состояние: тип, категория и счёт должны остаться
согласованными. `comment: null` очищает комментарий.
Переводы через этот маршрут не редактируются, возвращается 400.

### DELETE /transactions/:id

Ответ 204. Повторное удаление — 404.

## Переводы

### POST /transfers

Запрос:
`{ "date": "2026-11-27", "account_id": 1, "target_account_id": 2, "amount": 500000, "title": "Снятие наличных" }`

Ответ 201 — операция с `type: "transfer"`, `category: null`, заполненным
`target_account`.

Ограничения: счета должны различаться, оба принадлежать пользователю,
не быть в архиве и иметь одинаковую валюту.
Переводы не входят в агрегаты доходов и расходов и не расходуют лимиты.

## Бюджеты

Параметр GET: `period=YYYY-MM`.

Ответ 200:
`{ "data": [ { "id": 2, "period": "2026-11", "limit_amount": 2000000, "spent_amount": 1740000, "unconverted_amount": 0, "currency": "RUB", "category": { "id": 3, "name": "Продукты", "color": "#ef4444" }, "progress": 0.87, "state": "warning", "remaining_amount": 260000, "created_at": "...", "updated_at": "..." } ] }`

Значения state: ok при progress < 0.8, warning при 0.8 <= progress < 1,
exceeded при progress >= 1. progress может превышать 1,
remaining_amount при превышении отрицательный.

`category: null` означает общий лимит на все расходы периода.
`unconverted_amount` — сумма трат, для которых нет курса на дату операции.

POST: `{ "category_id": 3, "period": "2026-11", "limit_amount": 2000000, "currency": "RUB" }`

`category_id` можно опустить или передать null. Валюта по умолчанию —
основная валюта пользователя. Лимит возможен только на категорию расходов.
Уникальность: пользователь, категория, период. Дубликат — 409.
PATCH принимает limit_amount и currency. DELETE — 204.

## Курсы валют

### GET /fx/rates

`{ "data": [ { "base": "USD", "quote": "RUB", "date": "2026-11-01", "rate": 92.5 } ] }`

### PUT /fx/rates

`{ "base": "USD", "quote": "RUB", "date": "2026-11-01", "rate": 92.5 }`

Идемпотентно: повторная отправка обновляет значение.
Валюты должны различаться, курс больше нуля.
Обратный курс вычисляется автоматически как 1 / rate.
Пересчёт использует последний известный курс на дату не позже даты операции.

## Аналитика

### GET /stats/summary

Параметры: from, to, group_by (day | month). По умолчанию — текущий месяц, day.

Ответ 200:
`{ "data": { "currency": "RUB", "from": "2026-11-01", "to": "2026-11-30", "group_by": "day", "income": 9000000, "expense": 451500, "balance": 8548500, "unconverted_count": 0, "by_category": [ { "category_id": 3, "name": "Продукты", "color": "#ef4444", "amount": 451500 } ], "by_period": [ { "period": "2026-11-26", "income": 0, "expense": 125000 } ] } }`

Валюта берётся из настроек пользователя. Переводы исключены.
`by_category` содержит только расходы, отсортированные по убыванию суммы,
и служит источником для круговой диаграммы.
`by_period` служит источником для столбчатой диаграммы.
Периоды без операций не возвращаются, ось достраивает клиент.
`unconverted_count` — число операций без курса на дату.

### GET /stats/forecast

Ответ 200:
`{ "data": { "month": "2027-01", "method": "median", "months_used": 3, "months_window": ["2026-09", "2026-10", "2026-11"], "currency": "RUB", "total": 1360600, "by_category": [ { "category_id": 9, "name": "Жильё", "amount": 450000 } ] } }`

Прогноз — медиана месячных расходов по категории за три последних
завершённых месяца. Месяц без трат по категории учитывается как нулевой.
`months_used` — сколько месяцев окна фактически содержат данные.

## Обмен данными

### Формат CSV

Заголовок: `date,type,amount,currency,category,account,title,comment`

Пример строки: `2026-11-26,expense,1250.00,RUB,Продукты,Карта,Пятёрочка,`

Суммы в CSV — в основных единицах валюты с двумя знаками.
Разделитель запятая или точка с запятой, определяется автоматически.
Кодировка UTF-8, при экспорте добавляется BOM для корректного открытия в Excel.
Категория и счёт сопоставляются по названию без учёта регистра.

### POST /import/csv

multipart/form-data, поле `file`.
Параметры: `account_id` — счёт по умолчанию для строк без колонки account,
`dry_run=true` — проверка без записи.

Ответ 200:
`{ "data": { "imported": 142, "skipped": 3, "dry_run": false, "errors": [ { "line": 17, "reason": "категория не найдена: Кафе (expense)" } ] } }`

Валидные строки применяются одной транзакцией, невалидные перечисляются
с номером строки и причиной. Дубликаты пропускаются и попадают в skipped.
Файл больше 5 МБ — 413.

### GET /export/csv

Параметры: from, to, type, category_id, account_id, q.
Ответ 200, `Content-Type: text/csv; charset=utf-8`,
`Content-Disposition: attachment; filename="transactions-YYYY-MM-DD.csv"`.
Экспортируются все операции под фильтром, без пагинации.

## Отчёты

Объект отчёта:
`{ "id": 1, "name": "Расходы по месяцам", "params": { "from": "2026-09-01", "to": "2026-12-28", "group_by": "month" }, "created_at": "...", "updated_at": "..." }`

POST:
`{ "name": "Расходы по месяцам", "params": { "from": "2026-09-01", "to": "2026-12-28", "group_by": "month" } }`

Хранятся параметры, а не снимок данных.
GET /reports/:id/run возвращает `{ report, summary }`, где summary —
результат /stats/summary по сохранённым параметрам на актуальных данных.
Уникальность имени в рамках пользователя, дубликат — 409. DELETE — 204.

## Регулярные платежи

Объект шаблона:
`{ "id": 1, "title": "Аренда квартиры", "type": "expense", "amount": 4500000, "currency": "RUB", "frequency": "monthly", "next_date": "2027-01-01", "comment": "первого числа", "active": true, "account": { "id": 1, "name": "Карта" }, "category": { "id": 9, "name": "Жильё", "color": "#3b82f6" }, "created_at": "...", "updated_at": "..." }`

POST:
`{ "title": "Аренда квартиры", "account_id": 1, "category_id": 9, "type": "expense", "amount": 4500000, "frequency": "monthly", "next_date": "2027-01-01", "comment": "первого числа" }`

`frequency`: daily, weekly, monthly, yearly.
Валюта наследуется от счёта. Тип должен совпадать с типом категории.
PATCH принимает те же поля и `active: true|false`.

POST /recurring/:id/apply создаёт операцию датой `next_date` и сдвигает
`next_date` на один период вперёд. Ответ: `{ transaction, template }`.
День прижимается к концу месяца: 31 января даёт 28 февраля.

POST /recurring/apply-due применяет все активные шаблоны с `next_date`
не позже сегодняшней даты. Ответ — массив пар `{ transaction, template }`.

## Пагинация и лимиты

page по умолчанию 1, limit по умолчанию 20, максимум 100.
Размер тела JSON ограничен 1 МБ, CSV-файл — 5 МБ.