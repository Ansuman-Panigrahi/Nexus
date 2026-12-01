@file:OptIn(ExperimentalMaterial3Api::class)

package com.nexus.companion.ui.screens

import android.content.ClipData
import android.content.ClipboardManager
import android.content.ContentValues
import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color as AndroidColor
import android.graphics.Paint
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.util.Base64
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.Image
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ContentCopy
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Edit
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.PushPin
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Send
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material.icons.outlined.PushPin
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.AssistChip
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.nexus.companion.navigation.NexusDestination
import com.nexus.companion.state.BookmarkItem
import com.nexus.companion.state.ClipboardSnippet
import com.nexus.companion.state.LanMessage
import com.nexus.companion.state.NexusAppState
import com.nexus.companion.state.NexusNetworkClient
import com.nexus.companion.state.NoteItem
import com.nexus.companion.state.QueuedFile
import com.nexus.companion.state.TaskItem
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

// 1. DashboardScreen
@Composable
fun DashboardScreen(
    state: NexusAppState,
    onNavigate: (NexusDestination) -> Unit
) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text(
                text = "Nexus Companion",
                style = MaterialTheme.typography.headlineSmall
            )
            Spacer(modifier = Modifier.height(4.dp))
            Text(
                text = if (state.pairedDeviceName.isNotBlank()) {
                    "Paired with ${state.pairedDeviceName}"
                } else {
                    "Not paired yet • PC IP: ${state.pcIp}"
                },
                style = MaterialTheme.typography.bodyMedium,
                color = MaterialTheme.colorScheme.onSurfaceVariant
            )
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                StatCard(
                    title = "Bookmarks",
                    value = state.bookmarks.size.toString(),
                    modifier = Modifier.weight(1f),
                    onClick = { onNavigate(NexusDestination.Links) }
                )
                StatCard(
                    title = "Open Tasks",
                    value = state.tasks.count { !it.completed }.toString(),
                    modifier = Modifier.weight(1f),
                    onClick = { onNavigate(NexusDestination.Tasks) }
                )
                StatCard(
                    title = "Notes",
                    value = state.notes.size.toString(),
                    modifier = Modifier.weight(1f),
                    onClick = { onNavigate(NexusDestination.Notes) }
                )
            }
        }

        items(NexusDestination.drawerItems.filter { it != NexusDestination.Home }) { destination ->
            Card(
                onClick = { onNavigate(destination) },
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surfaceVariant
                ),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Icon(
                        imageVector = destination.icon,
                        contentDescription = destination.label,
                        tint = MaterialTheme.colorScheme.primary
                    )
                    Column {
                        Text(
                            text = destination.label,
                            style = MaterialTheme.typography.titleMedium
                        )
                        Text(
                            text = "Open ${destination.label.lowercase()}",
                            style = MaterialTheme.typography.bodySmall,
                            color = MaterialTheme.colorScheme.onSurfaceVariant
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun StatCard(
    title: String,
    value: String,
    modifier: Modifier = Modifier,
    onClick: () -> Unit
) {
    Card(
        onClick = onClick,
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.primaryContainer
        ),
        modifier = modifier
    ) {
        Column(modifier = Modifier.padding(12.dp)) {
            Text(
                text = value,
                style = MaterialTheme.typography.headlineSmall,
                color = MaterialTheme.colorScheme.onPrimaryContainer
            )
            Text(
                text = title,
                style = MaterialTheme.typography.labelMedium,
                color = MaterialTheme.colorScheme.onPrimaryContainer
            )
        }
    }
}

// 2. BookmarksScreen
@Composable
fun BookmarksScreen(state: NexusAppState) {
    val uriHandler = LocalUriHandler.current
    var searchQuery by remember { mutableStateOf("") }
    var showAddDialog by remember { mutableStateOf(false) }

    val filtered = state.bookmarks.filter {
        searchQuery.isBlank() ||
            it.title.contains(searchQuery, ignoreCase = true) ||
            it.url.contains(searchQuery, ignoreCase = true) ||
            it.tag.contains(searchQuery, ignoreCase = true)
    }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = { showAddDialog = true }) {
                Icon(Icons.Filled.Add, contentDescription = "Add bookmark")
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    label = { Text("Search bookmarks") },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            }
            if (filtered.isEmpty()) {
                item {
                    Text(
                        text = "No bookmarks found.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant
                    )
                }
            }
            items(filtered, key = { it.id }) { item ->
                Card(
                    onClick = {
                        runCatching { uriHandler.openUri(item.url) }
                    },
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceVariant
                    ),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(text = item.title, style = MaterialTheme.typography.titleMedium)
                            Text(
                                text = item.url,
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.primary,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis
                            )
                            Spacer(modifier = Modifier.height(4.dp))
                            AssistChip(onClick = { searchQuery = item.tag }, label = { Text(item.tag) })
                        }
                        IconButton(onClick = { state.bookmarks.remove(item) }) {
                            Icon(Icons.Filled.Delete, contentDescription = "Delete bookmark")
                        }
                    }
                }
            }
        }
    }

    if (showAddDialog) {
        var title by remember { mutableStateOf("") }
        var url by remember { mutableStateOf("https://") }
        var tag by remember { mutableStateOf("General") }
        AlertDialog(
            onDismissRequest = { showAddDialog = false },
            title = { Text("Add Bookmark") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = title,
                        onValueChange = { title = it },
                        label = { Text("Title") },
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = url,
                        onValueChange = { url = it },
                        label = { Text("URL") },
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = tag,
                        onValueChange = { tag = it },
                        label = { Text("Tag") },
                        singleLine = true
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (title.isNotBlank() && url.isNotBlank()) {
                            state.bookmarks.add(
                                0,
                                BookmarkItem(
                                    title = title.trim(),
                                    url = url.trim(),
                                    tag = tag.ifBlank { "General" }.trim()
                                )
                            )
                            showAddDialog = false
                        }
                    }
                ) { Text("Save") }
            },
            dismissButton = {
                TextButton(onClick = { showAddDialog = false }) { Text("Cancel") }
            }
        )
    }
}

// 3. TasksScreen (with reminders)
@Composable
fun TasksScreen(state: NexusAppState) {
    var filter by remember { mutableStateOf("All") }
    var showAddDialog by remember { mutableStateOf(false) }

    val filtered = when (filter) {
        "Active" -> state.tasks.filter { !it.completed }
        "Done" -> state.tasks.filter { it.completed }
        else -> state.tasks.toList()
    }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = { showAddDialog = true }) {
                Icon(Icons.Filled.Add, contentDescription = "Add task")
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("All", "Active", "Done").forEach { option ->
                        FilterChip(
                            selected = filter == option,
                            onClick = { filter = option },
                            label = { Text(option) }
                        )
                    }
                }
            }
            items(filtered, key = { it.id }) { task ->
                Card(
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surfaceVariant
                    ),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(horizontal = 12.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Checkbox(
                            checked = task.completed,
                            onCheckedChange = { checked ->
                                val idx = state.tasks.indexOfFirst { it.id == task.id }
                                if (idx >= 0) state.tasks[idx] = task.copy(completed = checked)
                            }
                        )
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = task.title,
                                style = MaterialTheme.typography.bodyLarge,
                                textDecoration = if (task.completed) TextDecoration.LineThrough else TextDecoration.None
                            )
                            if (task.reminder.isNotBlank()) {
                                Text(
                                    text = "Reminder: ${task.reminder}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = MaterialTheme.colorScheme.primary
                                )
                            }
                        }
                        IconButton(onClick = { state.tasks.remove(task) }) {
                            Icon(Icons.Filled.Delete, contentDescription = "Delete task")
                        }
                    }
                }
            }
        }
    }

    if (showAddDialog) {
        var title by remember { mutableStateOf("") }
        var reminder by remember { mutableStateOf("") }
        AlertDialog(
            onDismissRequest = { showAddDialog = false },
            title = { Text("New Task") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = title,
                        onValueChange = { title = it },
                        label = { Text("Task title") },
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = reminder,
                        onValueChange = { reminder = it },
                        label = { Text("Reminder (e.g. Today 5:00 PM)") },
                        singleLine = true
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (title.isNotBlank()) {
                            state.tasks.add(
                                0,
                                TaskItem(title = title.trim(), reminder = reminder.trim())
                            )
                            showAddDialog = false
                        }
                    }
                ) { Text("Add") }
            },
            dismissButton = {
                TextButton(onClick = { showAddDialog = false }) { Text("Cancel") }
            }
        )
    }
}

// 4. DeveloperScreen (JSON, Base64/UUID, Currency, Unit, Percentage)
@Composable
fun DeveloperScreen() {
    val tabs = listOf("JSON", "Base64/UUID", "Currency", "Unit", "Percentage")
    var selectedTab by remember { mutableStateOf("JSON") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            tabs.forEach { tab ->
                FilterChip(
                    selected = selectedTab == tab,
                    onClick = { selectedTab = tab },
                    label = { Text(tab) }
                )
            }
        }

        when (selectedTab) {
            "JSON" -> JsonToolPanel()
            "Base64/UUID" -> Base64UuidPanel()
            "Currency" -> CurrencyToolPanel()
            "Unit" -> UnitToolPanel()
            "Percentage" -> PercentageToolPanel()
        }
    }
}

@Composable
private fun JsonToolPanel() {
    var input by remember { mutableStateOf("{\"name\":\"Nexus\",\"active\":true}") }
    var output by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf<String?>(null) }

    OutlinedTextField(
        value = input,
        onValueChange = { input = it },
        label = { Text("JSON Input") },
        minLines = 4,
        modifier = Modifier.fillMaxWidth()
    )
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Button(onClick = {
            errorMsg = null
            runCatching {
                val trimmed = input.trim()
                if (trimmed.startsWith("[")) JSONArray(trimmed).toString(2)
                else JSONObject(trimmed).toString(2)
            }.onSuccess { output = it }.onFailure { errorMsg = it.message }
        }) { Text("Format") }
        OutlinedButton(onClick = {
            errorMsg = null
            runCatching {
                val trimmed = input.trim()
                if (trimmed.startsWith("[")) JSONArray(trimmed).toString()
                else JSONObject(trimmed).toString()
            }.onSuccess { output = it }.onFailure { errorMsg = it.message }
        }) { Text("Minify") }
    }
    errorMsg?.let { Text(it, color = MaterialTheme.colorScheme.error) }
    if (output.isNotBlank()) {
        OutlinedTextField(
            value = output,
            onValueChange = {},
            readOnly = true,
            label = { Text("Result") },
            minLines = 4,
            modifier = Modifier.fillMaxWidth()
        )
    }
}

@Composable
private fun Base64UuidPanel() {
    var text by remember { mutableStateOf("") }
    var result by remember { mutableStateOf("") }
    var uuid by remember { mutableStateOf(UUID.randomUUID().toString()) }

    OutlinedTextField(
        value = text,
        onValueChange = { text = it },
        label = { Text("Text or Base64") },
        modifier = Modifier.fillMaxWidth()
    )
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Button(onClick = {
            result = Base64.encodeToString(text.toByteArray(), Base64.NO_WRAP)
        }) { Text("Encode") }
        OutlinedButton(onClick = {
            result = runCatching {
                String(Base64.decode(text.trim(), Base64.DEFAULT))
            }.getOrElse { "Invalid Base64" }
        }) { Text("Decode") }
    }
    if (result.isNotBlank()) {
        Text("Output: $result", fontFamily = FontFamily.Monospace)
    }
    HorizontalDivider()
    Text("UUID v4 Generator", style = MaterialTheme.typography.titleMedium)
    Text(uuid, fontFamily = FontFamily.Monospace)
    Button(onClick = { uuid = UUID.randomUUID().toString() }) {
        Text("Generate New UUID")
    }
}

@Composable
private fun CurrencyToolPanel() {
    val ratesToUsd = remember {
        mapOf("USD" to 1.0, "INR" to 83.5, "EUR" to 0.92, "GBP" to 0.79, "JPY" to 154.0)
    }
    var amount by remember { mutableStateOf("100") }
    var from by remember { mutableStateOf("USD") }
    var to by remember { mutableStateOf("INR") }

    OutlinedTextField(
        value = amount,
        onValueChange = { amount = it },
        label = { Text("Amount") },
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
        modifier = Modifier.fillMaxWidth()
    )
    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        CurrencyDropdown("From", from, ratesToUsd.keys.toList()) { from = it }
        CurrencyDropdown("To", to, ratesToUsd.keys.toList()) { to = it }
    }
    val value = amount.toDoubleOrNull() ?: 0.0
    val usd = value / (ratesToUsd[from] ?: 1.0)
    val converted = usd * (ratesToUsd[to] ?: 1.0)
    Text(
        text = String.format("%.2f %s = %.2f %s", value, from, converted, to),
        style = MaterialTheme.typography.titleMedium
    )
}

@Composable
private fun CurrencyDropdown(
    label: String,
    selected: String,
    options: List<String>,
    onSelect: (String) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    Box {
        OutlinedButton(onClick = { expanded = true }) {
            Text("$label: $selected")
        }
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            options.forEach { option ->
                DropdownMenuItem(
                    text = { Text(option) },
                    onClick = {
                        onSelect(option)
                        expanded = false
                    }
                )
            }
        }
    }
}

@Composable
private fun UnitToolPanel() {
    val conversions = listOf("km -> mi", "mi -> km", "kg -> lb", "lb -> kg", "°C -> °F", "°F -> °C")
    var selected by remember { mutableStateOf(conversions.first()) }
    var input by remember { mutableStateOf("10") }

    Row(
        modifier = Modifier.horizontalScroll(rememberScrollState()),
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        conversions.forEach { conv ->
            FilterChip(selected = selected == conv, onClick = { selected = conv }, label = { Text(conv) })
        }
    }
    OutlinedTextField(
        value = input,
        onValueChange = { input = it },
        label = { Text("Value") },
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
        modifier = Modifier.fillMaxWidth()
    )
    val v = input.toDoubleOrNull() ?: 0.0
    val out = when (selected) {
        "km -> mi" -> v * 0.621371
        "mi -> km" -> v / 0.621371
        "kg -> lb" -> v * 2.20462
        "lb -> kg" -> v / 2.20462
        "°C -> °F" -> (v * 9.0 / 5.0) + 32.0
        else -> (v - 32.0) * 5.0 / 9.0
    }
    Text(text = String.format("Result: %.3f", out), style = MaterialTheme.typography.titleMedium)
}

@Composable
private fun PercentageToolPanel() {
    var x by remember { mutableStateOf("20") }
    var y by remember { mutableStateOf("150") }

    OutlinedTextField(
        value = x,
        onValueChange = { x = it },
        label = { Text("X (%)") },
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
        modifier = Modifier.fillMaxWidth()
    )
    OutlinedTextField(
        value = y,
        onValueChange = { y = it },
        label = { Text("Y (Base)") },
        keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Decimal),
        modifier = Modifier.fillMaxWidth()
    )
    val xv = x.toDoubleOrNull() ?: 0.0
    val yv = y.toDoubleOrNull() ?: 0.0
    val pctOf = (xv / 100.0) * yv
    val isWhatPct = if (yv != 0.0) (xv / yv) * 100.0 else 0.0
    Text(String.format("%.2f%% of %.2f = %.2f", xv, yv, pctOf), style = MaterialTheme.typography.bodyLarge)
    Text(String.format("%.2f is %.2f%% of %.2f", xv, isWhatPct, yv), style = MaterialTheme.typography.bodyLarge)
}

// 5. TransfersScreen
@Composable
fun TransfersScreen(state: NexusAppState) {
    val context = LocalContext.current
    val uriHandler = LocalUriHandler.current
    val scope = rememberCoroutineScope()
    var ipInput by remember(state.pcIp) { mutableStateOf(state.pcIp) }
    var messageInput by remember { mutableStateOf("") }
    var statusText by remember { mutableStateOf<String?>(null) }
    var isBusy by remember { mutableStateOf(false) }

    suspend fun refreshLanData(silent: Boolean = false) {
        if (ipInput.isBlank()) return
        NexusNetworkClient.fetchLanMessages(ipInput)
            .onSuccess { msgs ->
                state.lanMessages.clear()
                state.lanMessages.addAll(msgs)
                if (!silent) statusText = "Fetched ${msgs.size} messages"
            }
            .onFailure { if (!silent) statusText = it.message }
        NexusNetworkClient.fetchSharedFiles(ipInput)
            .onSuccess { files ->
                state.sharedLanFiles.clear()
                state.sharedLanFiles.addAll(files)
            }
    }

    LaunchedEffect(ipInput) {
        while (isActive) {
            if (ipInput.isNotBlank()) {
                refreshLanData(silent = true)
            }
            delay(5000)
        }
    }

    val filePicker = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri != null) {
            val fileName = resolveFileName(context, uri)
            val queued = QueuedFile(name = fileName, uriString = uri.toString(), status = "Uploading...")
            state.queuedFiles.add(0, queued)
            statusText = "Uploading $fileName..."
            scope.launch {
                val bytes = withContext(Dispatchers.IO) {
                    context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
                }
                val idx = state.queuedFiles.indexOfFirst { it.id == queued.id }
                if (bytes == null) {
                    if (idx >= 0) state.queuedFiles[idx] = queued.copy(status = "Failed: unreadable file")
                    statusText = "Could not read $fileName"
                    return@launch
                }
                NexusNetworkClient.uploadFile(ipInput, fileName, bytes)
                    .onSuccess {
                        if (idx >= 0) state.queuedFiles[idx] = queued.copy(status = "Uploaded • ${bytes.size / 1024} KB")
                        statusText = "Uploaded $fileName"
                        refreshLanData(silent = true)
                    }
                    .onFailure { err ->
                        if (idx >= 0) state.queuedFiles[idx] = queued.copy(status = "Failed: ${err.message}")
                        statusText = err.message
                    }
            }
        }
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("LAN Quick Messages & Files", style = MaterialTheme.typography.titleLarge)
            Spacer(modifier = Modifier.height(8.dp))
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = ipInput,
                    onValueChange = {
                        ipInput = it
                        state.updatePcIp(it)
                    },
                    label = { Text("PC LAN IP") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                IconButton(
                    onClick = {
                        scope.launch {
                            isBusy = true
                            refreshLanData(silent = false)
                            isBusy = false
                        }
                    }
                ) {
                    Icon(Icons.Filled.Refresh, contentDescription = "Refresh messages and files")
                }
            }
        }

        item {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = messageInput,
                    onValueChange = { messageInput = it },
                    label = { Text("Quick message to PC") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                IconButton(
                    enabled = !isBusy && messageInput.isNotBlank(),
                    onClick = {
                        val textToSend = messageInput.trim()
                        scope.launch {
                            isBusy = true
                            NexusNetworkClient.sendLanMessage(ipInput, textToSend)
                                .onSuccess {
                                    state.lanMessages.add(0, LanMessage(sender = "Android", text = textToSend))
                                    messageInput = ""
                                    statusText = "Message sent"
                                }
                                .onFailure { statusText = it.message }
                            isBusy = false
                        }
                    }
                ) {
                    Icon(Icons.Filled.Send, contentDescription = "Send")
                }
            }
            statusText?.let {
                Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
            }
        }

        if (state.lanMessages.isNotEmpty()) {
            item { Text("Recent LAN Messages", style = MaterialTheme.typography.titleMedium) }
            items(state.lanMessages, key = { it.id }) { msg ->
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(12.dp)) {
                        Text(msg.sender, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
                        Text(msg.text, style = MaterialTheme.typography.bodyMedium)
                    }
                }
            }
        }

        if (state.sharedLanFiles.isNotEmpty()) {
            item { Text("Shared LAN Files", style = MaterialTheme.typography.titleMedium) }
            items(state.sharedLanFiles, key = { "${it.id}_${it.name}" }) { shared ->
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(12.dp),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(shared.name, style = MaterialTheme.typography.titleSmall)
                            val meta = buildString {
                                if (shared.sender.isNotBlank()) append(shared.sender)
                                if (shared.size > 0L) {
                                    if (isNotEmpty()) append(" • ")
                                    append("${shared.size / 1024} KB")
                                }
                            }
                            if (meta.isNotBlank()) {
                                Text(meta, style = MaterialTheme.typography.bodySmall)
                            }
                        }
                        IconButton(
                            onClick = {
                                val url = NexusNetworkClient.sharedFileUrl(ipInput, shared.id, shared.name)
                                uriHandler.openUri(url)
                            }
                        ) {
                            Icon(Icons.Filled.Download, contentDescription = "Open or download file")
                        }
                    }
                }
            }
        }

        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Text("File Queue", style = MaterialTheme.typography.titleMedium)
                Button(onClick = { filePicker.launch(arrayOf("*/*")) }) {
                    Text("Pick & Upload")
                }
            }
        }

        items(state.queuedFiles, key = { it.id }) { file ->
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(12.dp),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(file.name, style = MaterialTheme.typography.titleSmall)
                        Text(file.status, style = MaterialTheme.typography.bodySmall)
                    }
                    IconButton(onClick = { state.queuedFiles.remove(file) }) {
                        Icon(Icons.Filled.Delete, contentDescription = "Remove file")
                    }
                }
            }
        }
    }
}

private fun resolveFileName(context: Context, uri: Uri): String {
    context.contentResolver.query(uri, null, null, null, null)?.use { cursor ->
        val idx = cursor.getColumnIndex(OpenableColumns.DISPLAY_NAME)
        if (idx >= 0 && cursor.moveToFirst()) {
            return cursor.getString(idx) ?: "selected_file"
        }
    }
    return uri.lastPathSegment ?: "selected_file"
}

// 6. NotesScreen
@Composable
fun NotesScreen(state: NexusAppState) {
    var searchQuery by remember { mutableStateOf("") }
    var editingNote by remember { mutableStateOf<NoteItem?>(null) }
    var showEditor by remember { mutableStateOf(false) }

    val sortedFiltered = state.notes
        .filter {
            searchQuery.isBlank() ||
                it.title.contains(searchQuery, ignoreCase = true) ||
                it.content.contains(searchQuery, ignoreCase = true)
        }
        .sortedByDescending { it.pinned }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = {
                editingNote = null
                showEditor = true
            }) {
                Icon(Icons.Filled.Add, contentDescription = "Add note")
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    label = { Text("Search notes") },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            }
            items(sortedFiltered, key = { it.id }) { note ->
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = note.title,
                                style = MaterialTheme.typography.titleMedium,
                                modifier = Modifier.weight(1f)
                            )
                            IconButton(onClick = {
                                val idx = state.notes.indexOfFirst { it.id == note.id }
                                if (idx >= 0) state.notes[idx] = note.copy(pinned = !note.pinned)
                            }) {
                                Icon(
                                    imageVector = if (note.pinned) Icons.Filled.PushPin else Icons.Outlined.PushPin,
                                    contentDescription = "Pin note"
                                )
                            }
                            IconButton(onClick = {
                                editingNote = note
                                showEditor = true
                            }) {
                                Icon(Icons.Filled.Edit, contentDescription = "Edit note")
                            }
                            IconButton(onClick = { state.notes.remove(note) }) {
                                Icon(Icons.Filled.Delete, contentDescription = "Delete note")
                            }
                        }
                        if (note.content.isNotBlank()) {
                            Text(text = note.content, style = MaterialTheme.typography.bodyMedium)
                        }
                    }
                }
            }
        }
    }

    if (showEditor) {
        var title by remember(editingNote) { mutableStateOf(editingNote?.title ?: "") }
        var content by remember(editingNote) { mutableStateOf(editingNote?.content ?: "") }
        AlertDialog(
            onDismissRequest = { showEditor = false },
            title = { Text(if (editingNote == null) "New Note" else "Edit Note") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = title,
                        onValueChange = { title = it },
                        label = { Text("Title") },
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = content,
                        onValueChange = { content = it },
                        label = { Text("Content") },
                        minLines = 3
                    )
                }
            },
            confirmButton = {
                Button(onClick = {
                    if (title.isNotBlank() || content.isNotBlank()) {
                        val existing = editingNote
                        if (existing == null) {
                            state.notes.add(0, NoteItem(title = title.ifBlank { "Untitled" }.trim(), content = content.trim()))
                        } else {
                            val idx = state.notes.indexOfFirst { it.id == existing.id }
                            if (idx >= 0) {
                                state.notes[idx] = existing.copy(
                                    title = title.ifBlank { "Untitled" }.trim(),
                                    content = content.trim(),
                                    updatedAt = System.currentTimeMillis()
                                )
                            }
                        }
                        showEditor = false
                    }
                }) { Text("Save") }
            },
            dismissButton = {
                TextButton(onClick = { showEditor = false }) { Text("Cancel") }
            }
        )
    }
}

// 7. ClipboardScreen
@Composable
fun ClipboardScreen(state: NexusAppState) {
    val context = LocalContext.current
    var searchQuery by remember { mutableStateOf("") }
    var showAddDialog by remember { mutableStateOf(false) }
    var copiedMessage by remember { mutableStateOf<String?>(null) }

    val filtered = state.clipboardSnippets.filter {
        searchQuery.isBlank() ||
            it.content.contains(searchQuery, ignoreCase = true) ||
            it.language.contains(searchQuery, ignoreCase = true)
    }

    Scaffold(
        floatingActionButton = {
            FloatingActionButton(onClick = { showAddDialog = true }) {
                Icon(Icons.Filled.Add, contentDescription = "Add snippet")
            }
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                OutlinedTextField(
                    value = searchQuery,
                    onValueChange = { searchQuery = it },
                    label = { Text("Search snippets or language") },
                    leadingIcon = { Icon(Icons.Filled.Search, contentDescription = null) },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
                copiedMessage?.let {
                    Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
                }
            }
            items(filtered, key = { it.id }) { snippet ->
                Card(
                    colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            AssistChip(onClick = { searchQuery = snippet.language }, label = { Text(snippet.language) })
                            Row {
                                IconButton(onClick = {
                                    val cm = context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                                    cm.setPrimaryClip(ClipData.newPlainText("Nexus Snippet", snippet.content))
                                    copiedMessage = "Copied to clipboard"
                                }) {
                                    Icon(Icons.Filled.ContentCopy, contentDescription = "Copy")
                                }
                                IconButton(onClick = { state.clipboardSnippets.remove(snippet) }) {
                                    Icon(Icons.Filled.Delete, contentDescription = "Delete")
                                }
                            }
                        }
                        Text(
                            text = snippet.content,
                            fontFamily = FontFamily.Monospace,
                            style = MaterialTheme.typography.bodyMedium
                        )
                    }
                }
            }
        }
    }

    if (showAddDialog) {
        var content by remember { mutableStateOf("") }
        var language by remember { mutableStateOf("kotlin") }
        AlertDialog(
            onDismissRequest = { showAddDialog = false },
            title = { Text("Save Snippet") },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = language,
                        onValueChange = { language = it },
                        label = { Text("Language tag (e.g. kotlin, bash, json)") },
                        singleLine = true
                    )
                    OutlinedTextField(
                        value = content,
                        onValueChange = { content = it },
                        label = { Text("Code or text") },
                        minLines = 3
                    )
                }
            },
            confirmButton = {
                Button(onClick = {
                    if (content.isNotBlank()) {
                        state.clipboardSnippets.add(
                            0,
                            ClipboardSnippet(content = content.trim(), language = language.ifBlank { "text" }.trim())
                        )
                        showAddDialog = false
                    }
                }) { Text("Save") }
            },
            dismissButton = {
                TextButton(onClick = { showAddDialog = false }) { Text("Cancel") }
            }
        )
    }
}

// 8. TranslateScreen
@Composable
fun TranslateScreen() {
    val languages = remember {
        listOf(
            "English" to "en",
            "Hindi" to "hi",
            "Odia" to "or",
            "Japanese" to "ja",
            "Spanish" to "es"
        )
    }
    var sourceLang by remember { mutableStateOf(languages[0]) }
    var targetLang by remember { mutableStateOf(languages[1]) }
    var sourceText by remember { mutableStateOf("") }
    var translatedText by remember { mutableStateOf("") }
    var errorMsg by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(text = "Translate", style = MaterialTheme.typography.titleLarge)
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            LanguageDropdown("From", sourceLang, languages) { sourceLang = it }
            IconButton(onClick = {
                val tmp = sourceLang
                sourceLang = targetLang
                targetLang = tmp
            }) {
                Icon(Icons.Filled.SwapHoriz, contentDescription = "Swap languages")
            }
            LanguageDropdown("To", targetLang, languages) { targetLang = it }
        }
        OutlinedTextField(
            value = sourceText,
            onValueChange = { sourceText = it },
            label = { Text("Enter text to translate") },
            minLines = 3,
            modifier = Modifier.fillMaxWidth()
        )
        Button(
            enabled = !isLoading && sourceText.isNotBlank(),
            onClick = {
                scope.launch {
                    isLoading = true
                    errorMsg = null
                    NexusNetworkClient.translateText(sourceText, sourceLang.second, targetLang.second)
                        .onSuccess { translatedText = it }
                        .onFailure { errorMsg = it.message }
                    isLoading = false
                }
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            if (isLoading) {
                CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp)
                Spacer(modifier = Modifier.width(8.dp))
            }
            Text("Translate")
        }
        errorMsg?.let { Text(it, color = MaterialTheme.colorScheme.error) }
        if (translatedText.isNotBlank()) {
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(14.dp)) {
                    Text(targetLang.first, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
                    Spacer(modifier = Modifier.height(4.dp))
                    Text(translatedText, style = MaterialTheme.typography.bodyLarge)
                }
            }
        }
    }
}

@Composable
private fun LanguageDropdown(
    label: String,
    selected: Pair<String, String>,
    options: List<Pair<String, String>>,
    onSelect: (Pair<String, String>) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    Box {
        OutlinedButton(onClick = { expanded = true }) {
            Text("$label: ${selected.first}")
        }
        DropdownMenu(expanded = expanded, onDismissRequest = { expanded = false }) {
            options.forEach { option ->
                DropdownMenuItem(
                    text = { Text(option.first) },
                    onClick = {
                        onSelect(option)
                        expanded = false
                    }
                )
            }
        }
    }
}

// 9. DevicesScreen
@Composable
fun DevicesScreen(state: NexusAppState) {
    val scope = rememberCoroutineScope()
    var ipInput by remember(state.pcIp) { mutableStateOf(state.pcIp) }
    var pinInput by remember { mutableStateOf("") }
    var quickMsg by remember { mutableStateOf("") }
    var statusMsg by remember { mutableStateOf<String?>(null) }
    var isBusy by remember { mutableStateOf(false) }

    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        item {
            Text("Devices & LAN Pairing", style = MaterialTheme.typography.titleLarge)
            if (state.pairedDeviceName.isNotBlank()) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    modifier = Modifier.padding(top = 4.dp)
                ) {
                    Icon(Icons.Filled.CheckCircle, contentDescription = null, tint = MaterialTheme.colorScheme.primary)
                    Text("Paired: ${state.pairedDeviceName}", style = MaterialTheme.typography.bodyMedium)
                }
            }
        }

        item {
            OutlinedTextField(
                value = ipInput,
                onValueChange = {
                    ipInput = it
                    state.updatePcIp(it)
                },
                label = { Text("PC LAN IP (e.g. 192.168.1.100)") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(8.dp))
            OutlinedTextField(
                value = pinInput,
                onValueChange = { pinInput = it },
                label = { Text("Pairing PIN") },
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(modifier = Modifier.height(8.dp))
            Button(
                enabled = !isBusy,
                onClick = {
                    scope.launch {
                        isBusy = true
                        NexusNetworkClient.pairWithPc(ipInput, pinInput)
                            .onSuccess { deviceName ->
                                state.setPairedDevice(deviceName)
                                statusMsg = "Paired with $deviceName"
                            }
                            .onFailure { statusMsg = it.message }
                        isBusy = false
                    }
                },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Pair with PC")
            }
        }

        item {
            HorizontalDivider()
            Text("LAN Quick Messages", style = MaterialTheme.typography.titleMedium)
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                OutlinedTextField(
                    value = quickMsg,
                    onValueChange = { quickMsg = it },
                    label = { Text("Message") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                IconButton(
                    enabled = !isBusy && quickMsg.isNotBlank(),
                    onClick = {
                        val msg = quickMsg.trim()
                        scope.launch {
                            isBusy = true
                            NexusNetworkClient.sendLanMessage(ipInput, msg)
                                .onSuccess {
                                    state.lanMessages.add(0, LanMessage(sender = "Android", text = msg))
                                    quickMsg = ""
                                    statusMsg = "Sent to PC"
                                }
                                .onFailure { statusMsg = it.message }
                            isBusy = false
                        }
                    }
                ) {
                    Icon(Icons.Filled.Send, contentDescription = "Send")
                }
                IconButton(
                    enabled = !isBusy,
                    onClick = {
                        scope.launch {
                            isBusy = true
                            NexusNetworkClient.fetchLanMessages(ipInput)
                                .onSuccess { msgs ->
                                    state.lanMessages.clear()
                                    state.lanMessages.addAll(msgs)
                                    statusMsg = "Loaded ${msgs.size} messages"
                                }
                                .onFailure { statusMsg = it.message }
                            isBusy = false
                        }
                    }
                ) {
                    Icon(Icons.Filled.Refresh, contentDescription = "Refresh")
                }
            }
            statusMsg?.let {
                Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
            }
        }

        items(state.lanMessages, key = { it.id }) { msg ->
            Card(
                colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(12.dp)) {
                    Text(msg.sender, style = MaterialTheme.typography.labelMedium, color = MaterialTheme.colorScheme.primary)
                    Text(msg.text, style = MaterialTheme.typography.bodyMedium)
                }
            }
        }
    }
}

// 10. SettingsScreen
@Composable
fun SettingsScreen(state: NexusAppState) {
    var ipInput by remember(state.pcIp) { mutableStateOf(state.pcIp) }
    var showClearConfirm by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
            .verticalScroll(rememberScrollState()),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text(text = "Settings", style = MaterialTheme.typography.titleLarge)

        OutlinedTextField(
            value = ipInput,
            onValueChange = {
                ipInput = it
                state.updatePcIp(it)
            },
            label = { Text("PC LAN IP Preference") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )

        SettingToggleRow(
            title = "Auto-sync over Wi-Fi",
            checked = state.autoSync,
            onCheckedChange = { state.updateAutoSync(it) }
        )
        SettingToggleRow(
            title = "Shared clipboard",
            checked = state.clipboardSync,
            onCheckedChange = { state.updateClipboardSync(it) }
        )

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            modifier = Modifier.fillMaxWidth()
        ) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(16.dp),
                horizontalArrangement = Arrangement.SpaceBetween
            ) {
                Text("App Version", style = MaterialTheme.typography.bodyLarge)
                Text("1.0.0", style = MaterialTheme.typography.bodyMedium, color = MaterialTheme.colorScheme.onSurfaceVariant)
            }
        }

        Button(
            onClick = { showClearConfirm = true },
            colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Clear Local State")
        }
    }

    if (showClearConfirm) {
        AlertDialog(
            onDismissRequest = { showClearConfirm = false },
            title = { Text("Clear Local State?") },
            text = { Text("This will remove all local bookmarks, tasks, notes, snippets, and pairing info.") },
            confirmButton = {
                Button(
                    onClick = {
                        state.clearLocalState()
                        showClearConfirm = false
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                ) { Text("Clear") }
            },
            dismissButton = {
                TextButton(onClick = { showClearConfirm = false }) { Text("Cancel") }
            }
        )
    }
}

@Composable
private fun SettingToggleRow(
    title: String,
    checked: Boolean,
    onCheckedChange: (Boolean) -> Unit
) {
    Card(
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surfaceVariant
        ),
        modifier = Modifier.fillMaxWidth()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(text = title, style = MaterialTheme.typography.bodyLarge)
            Switch(checked = checked, onCheckedChange = onCheckedChange)
        }
    }
}

// 11. CreativeScreen
@Composable
fun CreativeScreen() {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var sourceBitmap by remember { mutableStateOf<Bitmap?>(null) }
    var topText by remember { mutableStateOf("") }
    var bottomText by remember { mutableStateOf("") }
    var statusText by remember { mutableStateOf<String?>(null) }
    var isSaving by remember { mutableStateOf(false) }

    val imagePicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri: Uri? ->
        if (uri != null) {
            scope.launch {
                val decoded = withContext(Dispatchers.IO) {
                    context.contentResolver.openInputStream(uri)?.use { stream ->
                        BitmapFactory.decodeStream(stream)
                    }
                }
                if (decoded != null) {
                    sourceBitmap = decoded
                    statusText = null
                } else {
                    statusText = "Could not load selected image"
                }
            }
        }
    }

    val previewBitmap = remember(sourceBitmap, topText, bottomText) {
        sourceBitmap?.let { renderMemeBitmap(it, topText, bottomText) }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp)
    ) {
        Text("Creative Studio", style = MaterialTheme.typography.titleLarge)
        Text(
            "Pick an image, add top and bottom captions, and export your meme.",
            style = MaterialTheme.typography.bodyMedium,
            color = MaterialTheme.colorScheme.onSurfaceVariant
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            Button(
                onClick = { imagePicker.launch("image/*") },
                modifier = Modifier.weight(1f)
            ) {
                Text("Pick Image")
            }
            OutlinedButton(
                enabled = previewBitmap != null && !isSaving,
                onClick = {
                    val bmp = previewBitmap ?: return@OutlinedButton
                    scope.launch {
                        isSaving = true
                        val result = withContext(Dispatchers.IO) {
                            saveBitmapToGallery(context, bmp)
                        }
                        result
                            .onSuccess { name -> statusText = "Saved $name to Pictures/Nexus" }
                            .onFailure { err -> statusText = "Save failed: ${err.message}" }
                        isSaving = false
                    }
                },
                modifier = Modifier.weight(1f)
            ) {
                Text(if (isSaving) "Saving..." else "Save / Export")
            }
        }

        OutlinedTextField(
            value = topText,
            onValueChange = { topText = it },
            label = { Text("Top Text") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )

        OutlinedTextField(
            value = bottomText,
            onValueChange = { bottomText = it },
            label = { Text("Bottom Text") },
            singleLine = true,
            modifier = Modifier.fillMaxWidth()
        )

        statusText?.let {
            Text(it, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.primary)
        }

        Card(
            colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant),
            modifier = Modifier.fillMaxWidth()
        ) {
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(12.dp),
                contentAlignment = Alignment.Center
            ) {
                if (previewBitmap != null) {
                    Image(
                        bitmap = previewBitmap.asImageBitmap(),
                        contentDescription = "Meme preview",
                        contentScale = ContentScale.Fit,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(320.dp)
                    )
                } else {
                    Text(
                        "No image selected yet. Tap Pick Image to start.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onSurfaceVariant,
                        modifier = Modifier.padding(vertical = 48.dp)
                    )
                }
            }
        }
    }
}

private fun renderMemeBitmap(source: Bitmap, topText: String, bottomText: String): Bitmap {
    val result = source.copy(Bitmap.Config.ARGB_8888, true)
    val canvas = Canvas(result)
    val textSize = (result.width.coerceAtLeast(300) / 11f).coerceIn(28f, 120f)
    val fillPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = AndroidColor.WHITE
        this.textSize = textSize
        textAlign = Paint.Align.CENTER
        typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
    }
    val strokePaint = Paint(fillPaint).apply {
        style = Paint.Style.STROKE
        strokeWidth = (textSize / 10f).coerceAtLeast(4f)
        color = AndroidColor.BLACK
    }

    val centerX = result.width / 2f
    if (topText.isNotBlank()) {
        val upper = topText.trim().uppercase()
        val topY = textSize * 1.25f
        canvas.drawText(upper, centerX, topY, strokePaint)
        canvas.drawText(upper, centerX, topY, fillPaint)
    }
    if (bottomText.isNotBlank()) {
        val upper = bottomText.trim().uppercase()
        val bottomY = result.height - textSize * 0.45f
        canvas.drawText(upper, centerX, bottomY, strokePaint)
        canvas.drawText(upper, centerX, bottomY, fillPaint)
    }
    return result
}

private fun saveBitmapToGallery(context: Context, bitmap: Bitmap): Result<String> = runCatching {
    val fileName = "nexus_meme_${System.currentTimeMillis()}.png"
    val values = ContentValues().apply {
        put(MediaStore.Images.Media.DISPLAY_NAME, fileName)
        put(MediaStore.Images.Media.MIME_TYPE, "image/png")
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            put(MediaStore.Images.Media.RELATIVE_PATH, "${Environment.DIRECTORY_PICTURES}/Nexus")
            put(MediaStore.Images.Media.IS_PENDING, 1)
        }
    }
    val resolver = context.contentResolver
    val uri = resolver.insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values)
        ?: error("Unable to create MediaStore entry")
    resolver.openOutputStream(uri)?.use { out ->
        if (!bitmap.compress(Bitmap.CompressFormat.PNG, 100, out)) {
            error("Failed to encode PNG")
        }
    } ?: error("Unable to open output stream")
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        values.clear()
        values.put(MediaStore.Images.Media.IS_PENDING, 0)
        resolver.update(uri, values, null, null)
    }
    fileName
}
