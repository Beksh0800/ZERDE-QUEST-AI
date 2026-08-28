# ZERDE QUEST AI

AI-платформа для формирования исследовательского мышления у учащихся начальных классов.
Ребёнок проходит путь от первой идеи до готового научного проекта: мини-миссия → Research Profile
→ выбор темы через AI → 7 шагов исследования → данные и график → собранный проект.

Интерфейс полностью на казахском языке.

## Стек

- **Next.js 15** (App Router) + TypeScript
- **Tailwind CSS v4**
- **Firebase Authentication** (email + пароль) и **Firestore**
- **OpenRouter** через Next.js API Routes (`openai/gpt-4o-mini`, фолбэк `google/gemini-2.5-flash-lite`)
- **Recharts** для графиков
- Деплой: **Vercel**

## Запуск

```bash
npm install
npm run dev
```

Открыть http://localhost:3000

## Переменные окружения

Скопировать `.env.example` в `.env` (или `.env.local`) и заполнить.
Ключ OpenRouter читается **только на сервере** и в браузер не попадает.

```
NEXT_PUBLIC_FIREBASE_*      # web-конфиг из Firebase Console
OPENROUTER_API_KEY          # https://openrouter.ai/keys
OPENROUTER_MODEL            # основная модель
OPENROUTER_MODEL_FALLBACK   # запасная, используется при ошибке основной
```

### Настройка Firebase

1. Firebase Console → Authentication → Sign-in method → включить **Email/Password**.
2. Firestore Database → создать базу.
3. Залить правила доступа из `firestore.rules`:
   ```bash
   npx firebase deploy --only firestore:rules
   ```

Без валидного `OPENROUTER_API_KEY` AI-шаги (стартовая миссия, генерация тем, анализ ответов,
чат-помощник) вернут ошибку — это ожидаемое поведение, mock-режима нет.

## Структура

```
src/
  app/                     страницы и API-роуты
    api/ai/analyze|topic|assist    единственные точки обращения к OpenRouter
    projects/[id]                  Research Workspace (7 шагов)
    projects/[id]/result           Project Constructor
  components/
    ui/                    базовые элементы (Button, Card, Input, ProgressBar…)
    layout/                шапка, AuthGuard, логотип, маскот
    quest/                 сайдбар квеста, панель AI, шаги 1–7
    data/                  таблица данных и график
    game/                  XP, уровни, бейджи
  lib/
    ai/                    промпты, схемы Zod, клиент OpenRouter, проверка токена
    firebase/              клиент, слой доступа к данным, перевод ошибок
    i18n/kk.ts             ВСЕ тексты интерфейса
    constants.ts           шаги, категории, уровни поддержки
    gamification.ts        XP, уровни, бейджи
  context/AuthContext.tsx  состояние авторизации и профилей
```

## Педагогический принцип

AI **никогда** не пишет ответ за ребёнка. На каждом шаге он оценивает ответ и задаёт встречный
вопрос. Уровень поддержки выбирается отдельно для каждого из пяти навыков на основе Research Profile:

| Уровень навыка | Поддержка AI | Поведение |
|---|---|---|
| beginner | `GUIDED` | дробит задание, даёт шаблон с пропусками |
| developing | `GUIDED_THINKING` | сначала ждёт свой ответ, потом уточняет |
| advanced | `INDEPENDENT` | открытое задание, требует обоснования |

## Модель данных Firestore

- `users/{uid}` — профиль, интересы, XP/бейджи
- `researchProfiles/{uid}` — 5 навыков (`beginner` / `developing` / `advanced`)
- `diagnosticResults/{uid}` — ответы стартовой миссии и её анализ
- `projects/{projectId}` — проект, статус, `currentStep` и данные всех 7 шагов

Активным (`active`) одновременно может быть только один проект.

## Проверки

```bash
npm run typecheck
npm run lint
npm run build
```

## Деплой на Vercel

1. Импортировать репозиторий в Vercel.
2. Добавить переменные окружения из `.env.example` в Project Settings → Environment Variables.
3. `NEXT_PUBLIC_SITE_URL` выставить в боевой домен.
