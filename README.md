# Bongo Quiz scoreboard

## Passcode

There are no user accounts. When the page loads it asks for one secret
passcode, and every screen (scores, timer control, questions, admin) stays
locked until it is entered. Each device only needs it once; the **Lock**
button on the role screen locks that device again.

The passcode is stored in the Firebase database at `auth/passcode`, never in
the website code. The database rules stop any visitor from reading or
changing it, so only someone with access to the Firebase console can see or
set it.

**Set or change the passcode** in the [Firebase console](https://console.firebase.google.com):

1. Open your project, then **Realtime Database → Data**.
2. Hover over the root of the database and click **+**. Enter the key
   `auth` and, under it, the key `passcode` with your passcode as the value
   (or click the existing `passcode` value to edit it). Press **Enter**.
   The value is case-sensitive and must be text.
3. Changing the passcode locks every device at once. Anyone using the board
   then has to type the new passcode.

**One-time setup** (or after changing `database.rules.json`):

1. **Authentication → Sign-in method:** make sure **Anonymous** is enabled
   (devices unlock without an account; Email/Password is no longer needed).
2. **Realtime Database → Rules:** replace the rules with the contents of
   [`database.rules.json`](database.rules.json) and click **Publish**.
3. Clean-up from the old login: in **Realtime Database → Data**, delete
   `auth/pin`, `auth/sessions`, `auth/loginLog` and `auth/superAdmins`, and in
   **Authentication → Users** delete the old super admin email user.

### Local testing with emulators

```bash
firebase emulators:start --only database,auth   # uses database.rules.json
VITE_USE_EMULATORS=true npm run dev
```

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
