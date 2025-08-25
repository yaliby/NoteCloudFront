# Electron + Vite + React (TypeScript) — Skeleton

נקי וריק — מצע לעבודה: פיתוח מהיר עם Vite ואריזה לפרודקשן עם electron-builder.

## פקודות
```bash
npm i            # התקנת תלויות
npm run dev      # פיתוח: Vite + Electron יחד
npm run build    # בניית Web (Vite) ואז אריזת אפליקציית Electron
npm run preview  # תצוגה מקומית של build ה-Web (לא Electron)
```

## מה בפנים
- Vite + React + TypeScript (תיקיית `src/`)
- Electron main/preload (תיקיית `electron/`)
- קונפיג לבילד (electron-builder) בתוך `package.json`
- קונפיג Vite עם `base: './'` כדי לטעון קבצים לוקאליים בפרודקשן

## איך זה עובד
- מצב פיתוח: Electron טוען את `http://localhost:5173` (Vite).
- מצב פרודקשן: Electron טוען את `dist/index.html` שנוצר ע״י `vite build`.

## הערות אבטחה
- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` ב־BrowserWindow
- API מינימלי ב־preload: `window.api.ping()` כדוגמה. הוסיפו ערוצים משלכם לפי צורך.

## לאן להמשיך
- הוסיפו את הלוגיקה שלכם ב־`src/`.
- הוסיפו ערוצי IPC ב־`electron/main.cjs` וב־`electron/preload.cjs`.
- להוספת אייקונים ואינדקסים, צרו תיקיית `build/` עם אייקונים לפי electron-builder.
