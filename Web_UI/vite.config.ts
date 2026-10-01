import path from 'path'
import { webUiConfig } from './vite.config.base'

// Thin wrapper: all config lives in vite.config.base.ts, which the repo-root
// vite.config.ts also calls. Change settings there, not here.
export default webUiConfig(path.resolve(__dirname))
