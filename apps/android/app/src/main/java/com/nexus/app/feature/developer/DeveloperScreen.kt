package com.nexus.app.feature.developer

import android.util.Base64
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.FilterChip
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.PrimaryTabRow
import androidx.compose.material3.Tab
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import org.json.JSONArray
import org.json.JSONObject
import java.util.UUID

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DeveloperScreen(modifier: Modifier = Modifier) {
    var selectedTab by remember { mutableIntStateOf(0) }
    val tabs = listOf("JSON", "Base64 / UUID", "Converters")

    Column(modifier = modifier.fillMaxSize()) {
        PrimaryTabRow(selectedTabIndex = selectedTab) {
            tabs.forEachIndexed { index, title ->
                Tab(
                    selected = selectedTab == index,
                    onClick = { selectedTab = index },
                    text = { Text(title) }
                )
            }
        }

        Column(
            modifier = Modifier
                .fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            when (selectedTab) {
                0 -> JsonFormatterSection()
                1 -> Base64UuidSection()
                2 -> ConvertersSection()
            }
        }
    }
}

@Composable
private fun JsonFormatterSection() {
    var input by remember { mutableStateOf("""{"name":"Nexus","version":1,"active":true}""") }
    var output by remember { mutableStateOf("") }
    var errorMessage by remember { mutableStateOf<String?>(null) }

    OutlinedTextField(
        value = input,
        onValueChange = { input = it },
        label = { Text("JSON Input") },
        minLines = 5,
        modifier = Modifier.fillMaxWidth()
    )

    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Button(onClick = {
            try {
                val trimmed = input.trim()
                output = when {
                    trimmed.startsWith("{") -> JSONObject(trimmed).toString(2)
                    trimmed.startsWith("[") -> JSONArray(trimmed).toString(2)
                    else -> throw IllegalArgumentException("Input must start with '{' or '['")
                }
                errorMessage = null
            } catch (e: Exception) {
                errorMessage = e.message ?: "Invalid JSON"
            }
        }) {
            Text("Format")
        }

        OutlinedButton(onClick = {
            try {
                val trimmed = input.trim()
                output = when {
                    trimmed.startsWith("{") -> JSONObject(trimmed).toString()
                    trimmed.startsWith("[") -> JSONArray(trimmed).toString()
                    else -> throw IllegalArgumentException("Input must start with '{' or '['")
                }
                errorMessage = null
            } catch (e: Exception) {
                errorMessage = e.message ?: "Invalid JSON"
            }
        }) {
            Text("Minify")
        }
    }

    if (errorMessage != null) {
        Text(
            text = errorMessage!!,
            color = MaterialTheme.colorScheme.error,
            style = MaterialTheme.typography.bodySmall
        )
    }

    if (output.isNotEmpty()) {
        Card(modifier = Modifier.fillMaxWidth()) {
            Text(
                text = output,
                fontFamily = FontFamily.Monospace,
                style = MaterialTheme.typography.bodySmall,
                modifier = Modifier.padding(12.dp)
            )
        }
    }
}

@Composable
private fun Base64UuidSection() {
    var textInput by remember { mutableStateOf("Hello Nexus") }
    var base64Result by remember { mutableStateOf("") }
    var generatedUuid by remember { mutableStateOf(UUID.randomUUID().toString()) }

    Text(
        text = "Base64 Encoder / Decoder",
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.SemiBold
    )

    OutlinedTextField(
        value = textInput,
        onValueChange = { textInput = it },
        label = { Text("Text or Base64") },
        modifier = Modifier.fillMaxWidth()
    )

    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        Button(onClick = {
            base64Result = Base64.encodeToString(textInput.toByteArray(Charsets.UTF_8), Base64.NO_WRAP)
        }) {
            Text("Encode")
        }
        OutlinedButton(onClick = {
            base64Result = try {
                String(Base64.decode(textInput, Base64.DEFAULT), Charsets.UTF_8)
            } catch (_: Exception) {
                "Invalid Base64 input"
            }
        }) {
            Text("Decode")
        }
    }

    if (base64Result.isNotEmpty()) {
        Card(modifier = Modifier.fillMaxWidth()) {
            Text(
                text = base64Result,
                fontFamily = FontFamily.Monospace,
                modifier = Modifier.padding(12.dp)
            )
        }
    }

    Spacer(modifier = Modifier.height(8.dp))

    Text(
        text = "UUID v4 Generator",
        style = MaterialTheme.typography.titleMedium,
        fontWeight = FontWeight.SemiBold
    )

    Card(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = generatedUuid,
            fontFamily = FontFamily.Monospace,
            modifier = Modifier.padding(12.dp)
        )
    }

    Button(onClick = { generatedUuid = UUID.randomUUID().toString() }) {
        Text("Generate New UUID")
    }
}

@Composable
private fun ConvertersSection() {
    var converterType by remember { mutableIntStateOf(0) }
    val types = listOf("Unit (km ↔ mi)", "Percentage", "Currency (USD ↔ EUR)")

    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        types.forEachIndexed { index, label ->
            FilterChip(
                selected = converterType == index,
                onClick = { converterType = index },
                label = { Text(label) }
            )
        }
    }

    when (converterType) {
        0 -> {
            var kmInput by remember { mutableStateOf("10") }
            val km = kmInput.toDoubleOrNull() ?: 0.0
            val miles = km * 0.621371
            OutlinedTextField(
                value = kmInput,
                onValueChange = { kmInput = it },
                label = { Text("Kilometers") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Text(
                text = String.format("%.4f miles", miles),
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.primary
            )
        }
        1 -> {
            var partInput by remember { mutableStateOf("25") }
            var totalInput by remember { mutableStateOf("200") }
            val part = partInput.toDoubleOrNull() ?: 0.0
            val total = totalInput.toDoubleOrNull() ?: 0.0
            val pct = if (total != 0.0) (part / total) * 100.0 else 0.0
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                OutlinedTextField(
                    value = partInput,
                    onValueChange = { partInput = it },
                    label = { Text("Value") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
                OutlinedTextField(
                    value = totalInput,
                    onValueChange = { totalInput = it },
                    label = { Text("Total") },
                    singleLine = true,
                    modifier = Modifier.weight(1f)
                )
            }
            Text(
                text = String.format("%.2f%%", pct),
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.primary
            )
        }
        2 -> {
            var usdInput by remember { mutableStateOf("100") }
            val usd = usdInput.toDoubleOrNull() ?: 0.0
            val eur = usd * 0.92
            OutlinedTextField(
                value = usdInput,
                onValueChange = { usdInput = it },
                label = { Text("USD ($)") },
                singleLine = true,
                modifier = Modifier.fillMaxWidth()
            )
            Text(
                text = String.format("€%.2f EUR (1 USD = 0.92 EUR)", eur),
                style = MaterialTheme.typography.titleMedium,
                color = MaterialTheme.colorScheme.primary
            )
        }
    }
}
