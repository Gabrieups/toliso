// O `getDefaultConfig` do Expo ja detecta a raiz do workspace sozinho a partir
// do SDK 53: ele configura `watchFolders` e `nodeModulesPaths` para encontrar
// `packages/core`, que e consumido como TypeScript (sem passo de build).
const { getDefaultConfig } = require("expo/metro-config")

const config = getDefaultConfig(__dirname)
const queryStringCompat = require.resolve("./query-string-compat")

config.resolver.resolveRequest = (context, moduleName, platform) => {
  // O Expo Router 57 espera as exportações nomeadas do query-string 7.
  if (moduleName === "query-string" && /[/\\]expo-router[/\\]/.test(context.originModulePath)) {
    return { type: "sourceFile", filePath: queryStringCompat }
  }

  return context.resolveRequest(context, moduleName, platform)
}

module.exports = config
