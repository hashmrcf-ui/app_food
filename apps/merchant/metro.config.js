// إعداد Metro للمونوريبو — ليتعرّف على الحزم المشتركة @superapp/*
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// راقب جذر المونوريبو لرؤية الحزم المشتركة
config.watchFolders = [workspaceRoot];
// ابحث عن node_modules في التطبيق ثم في الجذر
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
