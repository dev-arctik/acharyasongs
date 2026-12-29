// apps/mobile/plugins/withReleaseSigning.js
// Signs release builds with the app's own key. Android installs an update only over an app signed with the same key, so a release signed with the shared debug key could never be updated.
// The key's location and passwords come from ~/.gradle/gradle.properties, never from this repository, and there is deliberately no fallback to the debug key. Adapted from dev-arctik/hundi.

const { withGradleBlock } = require("./gradleBlock");

const BLOCK = `
def signingNames = ['ACHARYASONGS_UPLOAD_STORE_FILE', 'ACHARYASONGS_UPLOAD_STORE_PASSWORD', 'ACHARYASONGS_UPLOAD_KEY_ALIAS', 'ACHARYASONGS_UPLOAD_KEY_PASSWORD']
def signingMissing = signingNames.findAll { !findProperty(it) }
def signingPath = (findProperty('ACHARYASONGS_UPLOAD_STORE_FILE') ?: '').toString().replaceFirst('^~', System.getProperty('user.home'))
def signingFile = signingPath ? file(signingPath) : null

android {
    signingConfigs {
        release {
            if (signingMissing.isEmpty() && signingFile.exists()) {
                storeFile signingFile
                storePassword findProperty('ACHARYASONGS_UPLOAD_STORE_PASSWORD')
                keyAlias findProperty('ACHARYASONGS_UPLOAD_KEY_ALIAS')
                keyPassword findProperty('ACHARYASONGS_UPLOAD_KEY_PASSWORD')
            }
        }
    }
    buildTypes {
        release { signingConfig signingConfigs.release }
    }
}

// Checked only when a release is really being built, so development needs no key.
gradle.taskGraph.whenReady { graph ->
    def releasing = graph.allTasks.any { it.project == project && it.name in ['packageRelease', 'bundleRelease', 'validateSigningRelease'] }
    if (!releasing) return
    if (!signingMissing.isEmpty()) {
        throw new GradleException("Release signing is not set up. Add to ~/.gradle/gradle.properties, never to the repository: \${signingMissing.join(', ')}. See apps/mobile/README.md.")
    }
    if (!signingFile.exists()) {
        throw new GradleException("ACHARYASONGS_UPLOAD_STORE_FILE points to \${signingFile}, which does not exist. Fix the path or restore the key from its backup.")
    }
}
`;

module.exports = (config) => withGradleBlock(config, "release-signing", BLOCK);
