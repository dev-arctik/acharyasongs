// apps/mobile/plugins/withBundledCorpus.js
// Puts the songs and pictures inside release APKs, so the app works with no connection apart from the recordings themselves.
// Every release build packs them afresh (scripts/pack-corpus.mjs), so an APK can never carry an old corpus. Development builds leave them out and read from the computer instead.

const { withGradleBlock } = require("./gradleBlock");

const BLOCK = `
def packCorpus = tasks.register('packCorpus', Exec) {
    workingDir rootDir.parentFile
    commandLine 'node', 'scripts/pack-corpus.mjs'
}
tasks.matching { it.name == 'preReleaseBuild' }.configureEach { dependsOn packCorpus }

android {
    sourceSets {
        release { assets.srcDirs += [new File(rootDir.parentFile, '.corpus')] }
    }
}
`;

module.exports = (config) => withGradleBlock(config, "bundled-corpus", BLOCK);
