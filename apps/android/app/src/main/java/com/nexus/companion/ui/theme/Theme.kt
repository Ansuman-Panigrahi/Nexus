package com.nexus.companion.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val NexusDarkColorScheme = darkColorScheme(
    primary = Color(0xFF7C9CFF),
    onPrimary = Color(0xFF0B1B4A),
    primaryContainer = Color(0xFF213675),
    onPrimaryContainer = Color(0xFFDCE4FF),
    secondary = Color(0xFF5CE1E6),
    onSecondary = Color(0xFF003739),
    secondaryContainer = Color(0xFF144E52),
    onSecondaryContainer = Color(0xFFC2F7F9),
    tertiary = Color(0xFFB69DF8),
    onTertiary = Color(0xFF25144D),
    background = Color(0xFF0E1117),
    onBackground = Color(0xFFE6E9F0),
    surface = Color(0xFF151922),
    onSurface = Color(0xFFE6E9F0),
    surfaceVariant = Color(0xFF1E2430),
    onSurfaceVariant = Color(0xFFA7B0C0),
    outline = Color(0xFF323B4D),
    error = Color(0xFFFF6B6B),
    onError = Color(0xFF470007)
)

@Composable
fun NexusTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = NexusDarkColorScheme,
        typography = Typography(),
        content = content
    )
}
