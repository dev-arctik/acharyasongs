// apps/mobile/modules/app-installer/android/src/main/java/com/acharyasongs/installer/AppInstallerModule.kt
// Opens Android's own Update screen for a downloaded APK, after proving the file is the one that was published and is this app.
// Android then does the rest: it asks the listener, and refuses an update that is not signed with this app's key.

package com.acharyasongs.installer

import android.content.Intent
import android.os.Build
import androidx.core.content.FileProvider
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.security.MessageDigest

private const val APK_TYPE = "application/vnd.android.package-archive"

internal class WrongFileException : CodedException("ERR_WRONG_FILE", "The downloaded file is not the published update", null)

class AppInstallerModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("AppInstaller")

    // Whether the listener has allowed this app to install updates. Before Android 8 that was one switch for the whole phone, which the Update screen itself asks for.
    Function("canInstall") {
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      Build.VERSION.SDK_INT < Build.VERSION_CODES.O || context.packageManager.canRequestPackageInstalls()
    }

    // Runs off the main thread, so reading the whole file does not freeze the screen.
    AsyncFunction("openInstaller") { path: String, sha256: String ->
      val context = appContext.reactContext ?: throw Exceptions.ReactContextLost()
      val activity = appContext.currentActivity ?: throw Exceptions.MissingActivity()
      val apk = File(path)

      if (sha256Of(apk) != sha256) throw WrongFileException()
      // Android would install an APK with another name as a separate app, whoever signed it. With our name it insists on our key.
      if (context.packageManager.getPackageArchiveInfo(path, 0)?.packageName != context.packageName) throw WrongFileException()

      // The provider belongs to expo-file-system, and covers the app's cache folder.
      val uri = FileProvider.getUriForFile(context, "${context.packageName}.FileSystemFileProvider", apk)
      activity.startActivity(Intent(Intent.ACTION_VIEW).setDataAndType(uri, APK_TYPE).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION))
    }
  }

  private fun sha256Of(file: File): String {
    val digest = MessageDigest.getInstance("SHA-256")
    file.inputStream().use { input ->
      val buffer = ByteArray(1 shl 16)
      while (true) {
        val read = input.read(buffer)
        if (read < 0) break
        digest.update(buffer, 0, read)
      }
    }
    return digest.digest().joinToString("") { "%02x".format(it) }
  }
}
