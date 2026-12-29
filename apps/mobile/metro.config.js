// apps/mobile/metro.config.js
// Metro setup for the app inside this monorepo. Expo finds the workspace packages by itself; two things are added.
// Workspace source imports "./x.js" meaning x.ts, as TypeScript allows, which Metro would look for literally.
// In development the corpus is served from packages/corpus/data by this same server, so a phone needs only one address and `pnpm extract` output shows up without a copy.

const fs = require("node:fs");
const path = require("node:path");

const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
const packagesDir = path.resolve(__dirname, "../../packages");
const corpusDir = path.join(packagesDir, "corpus", "data");
const CORPUS_ROUTE = "/corpus/";

config.resolver.resolveRequest = (context, name, platform) => {
  const fromWorkspace = context.originModulePath.startsWith(packagesDir) && !context.originModulePath.includes("node_modules");
  const target = fromWorkspace && name.startsWith(".") && name.endsWith(".js") ? name.slice(0, -3) : name;
  return context.resolveRequest(context, target, platform);
};

const TYPES = { ".json": "application/json; charset=utf-8", ".jpg": "image/jpeg" };

function serveCorpus(req, res, next) {
  const { pathname } = new URL(req.url, "http://localhost");
  if (!pathname.startsWith(CORPUS_ROUTE)) return next();
  const file = path.join(corpusDir, decodeURIComponent(pathname.slice(CORPUS_ROUTE.length)));
  const type = TYPES[path.extname(file)];
  // path.join resolves "..", so checking the result keeps requests inside the corpus.
  if (!type || !file.startsWith(corpusDir + path.sep) || !fs.existsSync(file)) {
    res.statusCode = 404;
    return res.end();
  }
  res.setHeader("Content-Type", type);
  fs.createReadStream(file).pipe(res);
}

const enhance = config.server.enhanceMiddleware;
config.server.enhanceMiddleware = (middleware, server) => {
  const inner = enhance ? enhance(middleware, server) : middleware;
  return (req, res, next) => serveCorpus(req, res, () => inner(req, res, next));
};

module.exports = config;
