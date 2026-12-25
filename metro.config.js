const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const projectRoot = __dirname;
const srcRoot = path.join(projectRoot, 'src');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [projectRoot, srcRoot];

config.resolver.nodeModulesPaths = [path.join(projectRoot, 'node_modules')];

// No Windows, o Metro usa o Node crawler/watcher nativo (fs.watch) porque o
// Watchman não está disponível. Garante que pastas do projeto estejam sendo
// observadas para que o Fast Refresh / edição ao vivo dispare ao salvar arquivos.
if (process.platform === 'win32') {
  config.resolver.useWatchman = false;
}

config.resolver.extraNodeModules = new Proxy(
  { '~': srcRoot },
  {
    get: (target, name) => {
      if (name in target) return target[name];
      return path.join(projectRoot, 'node_modules', String(name));
    },
  }
);

module.exports = withNativeWind(config, {
  input: './global.css',
  inlineRem: 16,
  projectRoot: projectRoot,
  configPath: path.join(projectRoot, 'tailwind.config.js'),
});
