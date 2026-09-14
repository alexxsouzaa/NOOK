const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const projectRoot = __dirname;
const srcRoot = path.join(projectRoot, 'src');

const config = getDefaultConfig(projectRoot);

config.watchFolders = [projectRoot];

config.resolver.nodeModulesPaths = [path.join(projectRoot, 'node_modules')];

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
