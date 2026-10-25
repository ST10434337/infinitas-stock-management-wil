const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { ROOT, SetupError, loadDemoValues, appEnvironment } = require('./config.cjs');

function appPlan(target, values, offline = false) {
  const { host, env } = appEnvironment(target, values);
  const cwd = path.join(ROOT, target === 'web' ? 'Web_UI' : 'Mobile_UI');
  const name = target === 'web' ? 'vite' : 'expo';
  const manifest = require.resolve(`${name}/package.json`, { paths: [cwd] });
  const pkg = JSON.parse(fs.readFileSync(manifest, 'utf8'));
  const cli = path.resolve(path.dirname(manifest), pkg.bin[name]);
  if (!fs.existsSync(cli)) throw new Error('Installed CLI is missing. Run npm install from the repository root.');
  const args = target === 'web' ? ['--clearScreen', 'false'] : ['start', '--go', '--clear', '--port', '8082', ...(offline ? ['--offline'] : [])];
  return { target, host, cli, args, cwd, env };
}

// Keep both direct CLI processes together; stopping either one stops its sibling (Node.js, n.d.).
function launchApps(plans, spawnProcess = spawn, signals = process, logger = console) {
  const children = new Set();
  let stopping = false;
  const cleanup = () => {
    if (children.size) return;
    signals.removeListener('SIGINT', onInterrupt);
    signals.removeListener('SIGTERM', onTerminate);
  };
  const stop = (signal) => {
    stopping = true;
    for (const child of children) child.kill(signal);
  };
  const onInterrupt = () => { signals.exitCode ??= 0; stop('SIGINT'); };
  const onTerminate = () => { signals.exitCode ??= 1; stop('SIGTERM'); };
  signals.on('SIGINT', onInterrupt);
  signals.on('SIGTERM', onTerminate);
  try {
    for (const plan of plans) {
      // Expo owns keyboard input; Vite shares output without competing for terminal hotkeys.
      const stdio = plan.target === 'mobile' ? 'inherit' : ['ignore', 'inherit', 'inherit'];
      const child = spawnProcess(process.execPath, [plan.cli, ...plan.args], { cwd: plan.cwd, env: plan.env, stdio, shell: false });
      children.add(child);
      child.once('error', () => {
        logger.error(`Could not start Demo ${plan.target}. Stopping both apps.`);
        signals.exitCode = 1;
        stop('SIGTERM');
      });
      child.once('close', (code, signal) => {
        children.delete(child);
        if (!stopping) {
          signals.exitCode = code === 0 && !signal ? 0 : 1;
          logger.log(`Demo ${plan.target} stopped. Stopping both apps.`);
          stop('SIGTERM');
        }
        cleanup();
      });
    }
  } catch {
    logger.error('Could not launch the Demo apps. Stopping any started app.');
    signals.exitCode = 1;
    stop('SIGTERM');
    cleanup();
  }
}

function runApps(args = process.argv.slice(2)) {
  try {
    if (args.some(arg => !['--check', '--offline'].includes(arg))) {
      throw new SetupError('Use npm run emu:start, optionally with -- --check or -- --offline.');
    }
    const values = loadDemoValues();
    // Validate both plans before starting either server.
    const plans = ['web', 'mobile'].map(target => appPlan(target, values, args.includes('--offline')));
    for (const plan of plans) console.log(`Demo ${plan.target}: Firebase Auth ${plan.host}:9099; Data Connect ${plan.host}:9399.`);
    if (args.includes('--check')) {
      console.log('Both app configurations and installed CLIs verified. No servers started.');
      return;
    }
    console.log('Starting web and mobile. Keep this terminal open; Ctrl+C stops both. Firebase must already be running in Terminal 1.');
    launchApps(plans);
  } catch (error) {
    console.error(`Demo setup: ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { appPlan, launchApps, runApps };

// Node.js, n.d. Child process: child_process.spawn(command, args, options). [online] Available at: <https://nodejs.org/api/child_process.html#child_processspawncommand-args-options> [Accessed 26 October 2026].
