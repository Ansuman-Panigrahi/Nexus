package com.nexus.companion.navigation

import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.NavigationDrawerItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.nexus.companion.state.rememberNexusAppState
import com.nexus.companion.ui.screens.BookmarksScreen
import com.nexus.companion.ui.screens.ClipboardScreen
import com.nexus.companion.ui.screens.CreativeScreen
import com.nexus.companion.ui.screens.DashboardScreen
import com.nexus.companion.ui.screens.DeveloperScreen
import com.nexus.companion.ui.screens.DevicesScreen
import com.nexus.companion.ui.screens.NotesScreen
import com.nexus.companion.ui.screens.SettingsScreen
import com.nexus.companion.ui.screens.TasksScreen
import com.nexus.companion.ui.screens.TransfersScreen
import com.nexus.companion.ui.screens.TranslateScreen
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NexusNavHost() {
    val navController = rememberNavController()
    val drawerState = rememberDrawerState(initialValue = DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    val appState = rememberNexusAppState()

    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route
    val currentDestination = NexusDestination.fromRoute(currentRoute)

    val navigateTo: (NexusDestination) -> Unit = { destination ->
        navController.navigate(destination.route) {
            popUpTo(navController.graph.findStartDestination().id) {
                saveState = true
            }
            launchSingleTop = true
            restoreState = true
        }
    }

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet {
                Spacer(modifier = Modifier.height(12.dp))
                Text(
                    text = "Nexus",
                    style = MaterialTheme.typography.titleLarge,
                    modifier = Modifier.padding(horizontal = 28.dp, vertical = 12.dp)
                )
                HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp))
                NexusDestination.drawerItems.forEach { destination ->
                    NavigationDrawerItem(
                        icon = {
                            Icon(
                                imageVector = destination.icon,
                                contentDescription = destination.label
                            )
                        },
                        label = { Text(destination.label) },
                        selected = currentRoute == destination.route,
                        onClick = {
                            scope.launch { drawerState.close() }
                            navigateTo(destination)
                        },
                        modifier = Modifier.padding(NavigationDrawerItemDefaults.ItemPadding)
                    )
                }
            }
        }
    ) {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = { Text(currentDestination.label) },
                    navigationIcon = {
                        IconButton(
                            onClick = { scope.launch { drawerState.open() } }
                        ) {
                            Icon(
                                imageVector = Icons.Filled.Menu,
                                contentDescription = "Open navigation menu"
                            )
                        }
                    }
                )
            },
            bottomBar = {
                NavigationBar {
                    NexusDestination.bottomNavItems.forEach { destination ->
                        NavigationBarItem(
                            selected = currentRoute == destination.route,
                            onClick = { navigateTo(destination) },
                            icon = {
                                Icon(
                                    imageVector = destination.icon,
                                    contentDescription = destination.label
                                )
                            },
                            label = { Text(destination.label) }
                        )
                    }
                }
            }
        ) { innerPadding ->
            NavHost(
                navController = navController,
                startDestination = NexusDestination.Home.route,
                modifier = Modifier.padding(innerPadding)
            ) {
                composable(NexusDestination.Home.route) {
                    DashboardScreen(state = appState, onNavigate = navigateTo)
                }
                composable(NexusDestination.Links.route) {
                    BookmarksScreen(state = appState)
                }
                composable(NexusDestination.Tasks.route) {
                    TasksScreen(state = appState)
                }
                composable(NexusDestination.Tools.route) {
                    DeveloperScreen()
                }
                composable(NexusDestination.Transfers.route) {
                    TransfersScreen(state = appState)
                }
                composable(NexusDestination.Notes.route) {
                    NotesScreen(state = appState)
                }
                composable(NexusDestination.Clipboard.route) {
                    ClipboardScreen(state = appState)
                }
                composable(NexusDestination.Translate.route) {
                    TranslateScreen()
                }
                composable(NexusDestination.CreativeStudio.route) {
                    CreativeScreen()
                }
                composable(NexusDestination.DevicesSync.route) {
                    DevicesScreen(state = appState)
                }
                composable(NexusDestination.Settings.route) {
                    SettingsScreen(state = appState)
                }
            }
        }
    }
}
