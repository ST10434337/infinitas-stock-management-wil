import path from 'path'
import { webUiConfig } from './Web_UI/vite.config.base'

// Repo-root Vite config. This exists so `npx vite` / `npx vite build` work from the
// root: npx runs the vite binary directly and ignores package.json scripts, so without
// this it would look for index.html in the root and fail.
//
// .mts (not .ts) is deliberate: the root package.json has no "type": "module", so Vite
// would bundle a .ts config as CJS and fail to load the ESM-only @tailwindcss/vite.
// The .mts extension forces ESM. Web_UI's own config does not need this because
// Web_UI/package.json already declares "type": "module".
//
// Shares Web_UI/vite.config.base.ts with Web_UI's own config, so the two cannot drift.
// Output still goes to Web_UI/dist (outDir is relative to root).
export default webUiConfig(path.resolve(import.meta.dirname, 'Web_UI'))
