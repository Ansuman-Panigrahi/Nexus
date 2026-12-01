package com.nexus.companion.navigation

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AssignmentTurnedIn
import androidx.compose.material.icons.filled.Brush
import androidx.compose.material.icons.filled.Build
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.Devices
import androidx.compose.material.icons.filled.EditNote
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Link
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.SwapVert
import androidx.compose.material.icons.filled.Translate
import androidx.compose.ui.graphics.vector.ImageVector

sealed class NexusDestination(
    val route: String,
    val label: String,
    val icon: ImageVector
) {
    data object Home : NexusDestination("home", "Home", Icons.Filled.Home)
    data object Links : NexusDestination("links", "Links", Icons.Filled.Link)
    data object Tasks : NexusDestination("tasks", "Tasks", Icons.Filled.AssignmentTurnedIn)
    data object Tools : NexusDestination("tools", "Tools", Icons.Filled.Build)
    data object Transfers : NexusDestination("transfers", "Transfers", Icons.Filled.SwapVert)

    data object Notes : NexusDestination("notes", "Notes", Icons.Filled.EditNote)
    data object Clipboard : NexusDestination("clipboard", "Clipboard", Icons.Filled.ContentPaste)
    data object Translate : NexusDestination("translate", "Translate", Icons.Filled.Translate)
    data object CreativeStudio : NexusDestination("creative_studio", "Creative Studio", Icons.Filled.Brush)
    data object DevicesSync : NexusDestination("devices_sync", "Devices & Sync", Icons.Filled.Devices)
    data object Settings : NexusDestination("settings", "Settings", Icons.Filled.Settings)

    companion object {
        val bottomNavItems = listOf(Home, Links, Tasks, Tools, Transfers)
        val drawerItems = listOf(Notes, Clipboard, Translate, CreativeStudio, DevicesSync, Settings)
        val allDestinations = bottomNavItems + drawerItems

        fun fromRoute(route: String?): NexusDestination {
            return allDestinations.firstOrNull { it.route == route } ?: Home
        }
    }
}
