const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.resolver.assetExts.push('vrm');

// Three.jsモジュールの解決を回避
config.resolver.alias = {
  ...config.resolver.alias,
  'three': false,
  'babylonjs': false,
};

module.exports = config;

