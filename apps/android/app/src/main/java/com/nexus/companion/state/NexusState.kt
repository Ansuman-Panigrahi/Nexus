package com.nexus.companion.state

import android.content.Context
import android.content.SharedPreferences
import android.net.Uri
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.withContext
import java.net.Inet4Address
import java.net.InetSocketAddress
import java.net.NetworkInterface
import java.net.Socket
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.io.OutputStreamWriter
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder
import java.util.UUID

data class BookmarkItem(
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val url: String,
    val tag: String = "General"
)

data class TaskItem(
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val completed: Boolean = false,
    val reminder: String = ""
)

data class NoteItem(
    val id: String = UUID.randomUUID().toString(),
    val title: String,
    val content: String,
    val pinned: Boolean = false,
    val updatedAt: Long = System.currentTimeMillis()
)

data class ClipboardSnippet(
    val id: String = UUID.randomUUID().toString(),
    val content: String,
    val language: String = "text",
    val source: String = "Android"
)

data class LanMessage(
    val id: String = UUID.randomUUID().toString(),
    val sender: String,
    val text: String,
    val timestamp: String = ""
)

data class QueuedFile(
    val id: String = UUID.randomUUID().toString(),
    val name: String,
    val uriString: String,
    val status: String = "Queued"
)

data class SharedLanFile(
    val id: String,
    val name: String,
    val size: Long = 0L,
    val sender: String = "",
    val timestamp: String = ""
)

@Stable
class NexusAppState(private val prefs: SharedPreferences) {
    var pcIp by mutableStateOf(prefs.getString("pc_ip", "192.168.1.100") ?: "192.168.1.100")
        private set
    var pairedDeviceName by mutableStateOf(prefs.getString("paired_device", "") ?: "")
        private set
    var autoSync by mutableStateOf(prefs.getBoolean("auto_sync", true))
        private set
    var clipboardSync by mutableStateOf(prefs.getBoolean("clipboard_sync", true))
        private set

    val bookmarks = mutableStateListOf(
        BookmarkItem(title = "Nexus Web Dashboard", url = "https://nexus.local/dashboard", tag = "Workspace"),
        BookmarkItem(title = "Android Developers", url = "https://developer.android.com/jetpack/compose", tag = "Docs"),
        BookmarkItem(title = "Kotlin Lang", url = "https://kotlinlang.org/docs/home.html", tag = "Docs")
    )

    val tasks = mutableStateListOf(
        TaskItem(title = "Sync desktop clipboard", completed = false, reminder = "Today 6:00 PM"),
        TaskItem(title = "Review pending file transfers", completed = true, reminder = ""),
        TaskItem(title = "Verify device pairing", completed = false, reminder = "Tomorrow 9:00 AM")
    )

    val notes = mutableStateListOf(
        NoteItem(
            title = "Sprint Checklist",
            content = "Finalize LAN sync endpoints and test MyMemory translation.",
            pinned = true
        ),
        NoteItem(
            title = "Meeting Notes",
            content = "Discuss offline-first caching strategy for companion app.",
            pinned = false
        )
    )

    val clipboardSnippets = mutableStateListOf(
        ClipboardSnippet(content = "adb devices -l", language = "bash", source = "Desktop"),
        ClipboardSnippet(content = "git status --short", language = "bash", source = "Desktop"),
        ClipboardSnippet(
            content = "val scope = rememberCoroutineScope()",
            language = "kotlin",
            source = "Android"
        )
    )

    val lanMessages = mutableStateListOf<LanMessage>()
    val sharedLanFiles = mutableStateListOf<SharedLanFile>()
    val queuedFiles = mutableStateListOf(
        QueuedFile(name = "design-spec.pdf", uriString = "", status = "Completed • 2.4 MB"),
        QueuedFile(name = "build-logs.txt", uriString = "", status = "Queued • 184 KB")
    )

    fun updatePcIp(ip: String) {
        pcIp = ip.trim()
        prefs.edit().putString("pc_ip", pcIp).apply()
    }

    fun setPairedDevice(name: String) {
        pairedDeviceName = name
        prefs.edit().putString("paired_device", name).apply()
    }

    fun updateAutoSync(enabled: Boolean) {
        autoSync = enabled
        prefs.edit().putBoolean("auto_sync", enabled).apply()
    }

    fun updateClipboardSync(enabled: Boolean) {
        clipboardSync = enabled
        prefs.edit().putBoolean("clipboard_sync", enabled).apply()
    }

    fun clearLocalState() {
        bookmarks.clear()
        tasks.clear()
        notes.clear()
        clipboardSnippets.clear()
        lanMessages.clear()
        sharedLanFiles.clear()
        queuedFiles.clear()
        pairedDeviceName = ""
        prefs.edit().remove("paired_device").apply()
    }
}

@Composable
fun rememberNexusAppState(): NexusAppState {
    val context = LocalContext.current
    val prefs = remember(context) {
        context.getSharedPreferences("nexus_companion_prefs", Context.MODE_PRIVATE)
    }
    return remember(prefs) { NexusAppState(prefs) }
}

object NexusNetworkClient {
    suspend fun discoverPcIp(): Result<String> = withContext(Dispatchers.IO) {
        runCatching {
            val localIp = NetworkInterface.getNetworkInterfaces().toList()
                .flatMap { it.inetAddresses.toList() }
                .firstOrNull { !it.isLoopbackAddress && it is Inet4Address && it.isSiteLocalAddress }
                ?.hostAddress ?: error("No local Wi-Fi IP found")
            val prefix = localIp.substringBeforeLast('.') + "."
            val found = coroutineScope {
                (1..254).map { host ->
                    async {
                        val candidate = "$prefix$host"
                        try {
                            Socket().use { s ->
                                s.connect(InetSocketAddress(candidate, 8765), 250)
                            }
                            candidate
                        } catch (_: Exception) {
                            null
                        }
                    }
                }.awaitAll().firstOrNull { it != null }
            }
            found ?: error("No Nexus Desktop found on $prefix*")
        }
    }

    suspend fun pairWithPc(pcIp: String, pin: String): Result<String> = withContext(Dispatchers.IO) {
        runCatching {
            val cleanIp = pcIp.trim()
            require(cleanIp.isNotEmpty()) { "PC IP address is required" }
            require(pin.trim().isNotEmpty()) { "Pairing PIN is required" }
            val url = URL("http://$cleanIp:8765/pair")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 5000
                readTimeout = 5000
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
            }
            val payload = JSONObject().apply {
                put("pin", pin.trim())
                put("device", "Android Companion")
            }.toString()
            OutputStreamWriter(conn.outputStream).use { it.write(payload) }
            val code = conn.responseCode
            val body = readResponse(conn, code)
            if (code !in 200..299) {
                error("Pairing failed (HTTP $code): $body")
            }
            val json = runCatching { JSONObject(body) }.getOrNull()
            json?.optString("deviceName")?.takeIf { it.isNotBlank() } ?: "Workstation-PC ($cleanIp)"
        }
    }

    suspend fun fetchLanMessages(pcIp: String): Result<List<LanMessage>> = withContext(Dispatchers.IO) {
        runCatching {
            val cleanIp = pcIp.trim()
            require(cleanIp.isNotEmpty()) { "PC IP address is required" }
            val url = URL("http://$cleanIp:8765/messages")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 5000
                readTimeout = 5000
            }
            val code = conn.responseCode
            val body = readResponse(conn, code)
            if (code !in 200..299) {
                error("Fetch failed (HTTP $code): $body")
            }
            val array = if (body.trim().startsWith("[")) {
                JSONArray(body)
            } else {
                JSONObject(body).optJSONArray("messages") ?: JSONArray()
            }
            buildList {
                for (i in 0 until array.length()) {
                    val obj = array.optJSONObject(i) ?: continue
                    add(
                        LanMessage(
                            id = obj.optString("id", UUID.randomUUID().toString()),
                            sender = obj.optString("sender", "PC"),
                            text = obj.optString("text", ""),
                            timestamp = obj.optString("timestamp", "")
                        )
                    )
                }
            }
        }
    }

    suspend fun sendLanMessage(pcIp: String, text: String): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val cleanIp = pcIp.trim()
            require(cleanIp.isNotEmpty()) { "PC IP address is required" }
            require(text.isNotBlank()) { "Message cannot be empty" }
            val url = URL("http://$cleanIp:8765/messages")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 5000
                readTimeout = 5000
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
            }
            val payload = JSONObject().apply {
                put("sender", "Android")
                put("text", text.trim())
            }.toString()
            OutputStreamWriter(conn.outputStream).use { it.write(payload) }
            val code = conn.responseCode
            val body = readResponse(conn, code)
            if (code !in 200..299) {
                error("Send failed (HTTP $code): $body")
            }
        }
    }

    suspend fun uploadFile(
        pcIp: String,
        fileName: String,
        bytes: ByteArray
    ): Result<Unit> = withContext(Dispatchers.IO) {
        runCatching {
            val cleanIp = pcIp.trim()
            require(cleanIp.isNotEmpty()) { "PC IP address is required" }
            val encodedName = URLEncoder.encode(fileName, "UTF-8")
            val url = URL("http://$cleanIp:8765/files/upload?name=$encodedName&sender=android")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                connectTimeout = 10000
                readTimeout = 15000
                doOutput = true
                setRequestProperty("Content-Type", "application/octet-stream")
                setFixedLengthStreamingMode(bytes.size)
            }
            conn.outputStream.use { it.write(bytes) }
            val code = conn.responseCode
            val body = readResponse(conn, code)
            if (code !in 200..299) {
                error("Upload failed (HTTP $code): $body")
            }
        }
    }

    suspend fun fetchSharedFiles(pcIp: String): Result<List<SharedLanFile>> = withContext(Dispatchers.IO) {
        runCatching {
            val cleanIp = pcIp.trim()
            require(cleanIp.isNotEmpty()) { "PC IP address is required" }
            val url = URL("http://$cleanIp:8765/files")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 5000
                readTimeout = 5000
            }
            val code = conn.responseCode
            val body = readResponse(conn, code)
            if (code !in 200..299) {
                error("Fetch files failed (HTTP $code): $body")
            }
            val array = if (body.trim().startsWith("[")) {
                JSONArray(body)
            } else {
                JSONObject(body).optJSONArray("files") ?: JSONArray()
            }
            buildList {
                for (i in 0 until array.length()) {
                    val obj = array.optJSONObject(i) ?: continue
                    add(
                        SharedLanFile(
                            id = obj.optString("id", UUID.randomUUID().toString()),
                            name = obj.optString("name", "file"),
                            size = obj.optLong("size", 0L),
                            sender = obj.optString("sender", ""),
                            timestamp = obj.optString("timestamp", "")
                        )
                    )
                }
            }
        }
    }

    fun sharedFileUrl(pcIp: String, id: String, name: String): String {
        val cleanIp = pcIp.trim()
        return "http://$cleanIp:8765/share/${Uri.encode(id)}/${Uri.encode(name)}"
    }

    suspend fun translateText(
        text: String,
        sourceCode: String,
        targetCode: String
    ): Result<String> = withContext(Dispatchers.IO) {
        runCatching {
            require(text.isNotBlank()) { "Enter text to translate" }
            val encodedText = URLEncoder.encode(text.trim(), "UTF-8")
            val langPair = URLEncoder.encode("$sourceCode|$targetCode", "UTF-8")
            val url = URL("https://api.mymemory.translated.net/get?q=$encodedText&langpair=$langPair")
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 8000
                readTimeout = 8000
            }
            val code = conn.responseCode
            val body = readResponse(conn, code)
            if (code !in 200..299) {
                error("Translation failed (HTTP $code)")
            }
            val json = JSONObject(body)
            val responseData = json.optJSONObject("responseData")
            val translated = responseData?.optString("translatedText", "") ?: ""
            if (translated.isBlank()) error("No translation returned") else translated
        }
    }

    private fun readResponse(conn: HttpURLConnection, code: Int): String {
        val stream = if (code in 200..299) conn.inputStream else (conn.errorStream ?: conn.inputStream)
        return stream?.let { input ->
            BufferedReader(InputStreamReader(input)).use { it.readText() }
        } ?: ""
    }
}
