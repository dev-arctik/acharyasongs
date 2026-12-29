// apps/mobile/plugins/gradleBlock.js
// Adds a named block of Gradle to the generated android/app/build.gradle. Shared by the config plugins beside it.
// The block goes at the end, as a second `android {}`, rather than being patched into the template, so a change to Expo's template cannot break it. Gradle reads top to bottom, so ours wins.

const { withAppBuildGradle } = require("expo/config-plugins");

/** Running prebuild again replaces the block instead of adding a second copy. */
function withGradleBlock(config, name, block) {
  const begin = `// @generated begin ${name}`;
  const end = `// @generated end ${name}`;
  return withAppBuildGradle(config, (cfg) => {
    const { contents, language } = cfg.modResults;
    if (language !== "groovy") throw new Error(`${name}: expected a Groovy android/app/build.gradle.`);
    const from = contents.indexOf(begin);
    const to = contents.indexOf(end);
    const base = from === -1 || to === -1 ? contents : contents.slice(0, from) + contents.slice(to + end.length);
    cfg.modResults.contents = `${base.trimEnd()}\n\n${begin}\n${block.trim()}\n${end}\n`;
    return cfg;
  });
}

module.exports = { withGradleBlock };
