# NEXUS --- Complete Product, Architecture & Implementation Specification

**Document version:** 1.0\
**Product:** Nexus Personal Productivity Suite\
**Platforms:** Windows desktop + Android\
**Primary owner:** Personal-use project\
**Development approach:** Agentic AI-assisted implementation\
**Status:** Authoritative product and engineering specification

------------------------------------------------------------------------

## 0. Instructions to the AI coding agent

You are responsible for implementing the complete Nexus product
described in this document. Treat this file as the source of truth.

### Required working method

1.  Inspect the existing repository before changing anything. Preserve
    working code and existing user data.
2.  Create or update the project documentation and architecture
    decisions.
3.  Build the actual applications, not just mockups, static screens, or
    clickable prototypes.
4.  Implement features end-to-end: UI, persistence, validation, error
    states, permissions, tests, and documentation.
5.  Keep Windows and Android feature parity where specified, while using
    platform-native interactions where appropriate.
6.  Work in small, verifiable milestones. After each milestone:
    -   build the affected application;
    -   run automated tests;
    -   fix errors;
    -   update the checklist in `docs/IMPLEMENTATION_STATUS.md`;
    -   summarize what works and what remains.
7.  Do not mark a feature complete merely because its screen exists. It
    is complete only when its core behavior works and is tested.
8.  Do not silently omit, replace, or simplify a requirement. If a
    requirement is technically impossible or restricted by an operating
    system, document the limitation and implement the best compliant
    alternative.
9.  Do not introduce AI features, a browser extension, RSS, GitHub
    integrations, cloud accounts, subscriptions, analytics, or
    advertising.
10. Do not stop after producing an architecture proposal. Continue
    through implementation of the complete product. Ask the user only
    when a genuinely blocking choice cannot be resolved safely from this
    specification.
11. Keep secrets, API keys, pairing credentials, and private data out of
    source control and logs.
12. Never use undocumented/private APIs or scrape Google Translate's
    website as an unofficial translation API.

### Definition of done

Nexus is done when: - the Windows application builds and runs; - the
Android application builds and runs; - core modules persist data
locally; - LAN pairing and bidirectional data synchronization work
between real devices; - files can be sent in both directions with
progress, integrity verification, and retry/resume; - notifications work
within OS constraints; - installers and a portable Windows build are
produced; - backup/restore works; - critical flows have automated
tests; - documentation explains setup, permissions, builds,
troubleshooting, and limitations.

------------------------------------------------------------------------

# 1. Product vision

Nexus is a private, local-first personal productivity suite for one
person's Windows PC and Android phone.

It combines: - a customizable personal dashboard; - bookmarks and useful
links; - tasks, reminders, and calendar-style views; - practical
developer utilities; - saved clipboard snippets; - notes and a small
personal knowledge library; - file management and advanced search; -
two-way local-network file transfer; - QR generation, scanning, device
pairing, and QR-based sharing; - meme and basic image utilities; -
translation access; - global search and a command palette; - Windows
system-tray access and keyboard shortcuts; - customizable dashboard
widgets; - a controlled plugin foundation.

Nexus is not an AI product. The initial release must not require AI APIs
or AI services. Optional translation, weather, and media APIs may use
the internet, but the main app must remain useful when those services
are unavailable.

## Product principles

1.  **Local-first:** User data is stored locally on each device.
2.  **LAN-first synchronization:** Windows hosts the sync service;
    Android connects directly over the local network.
3.  **No mandatory cloud:** No hosted account or cloud backend is
    required.
4.  **Useful, not decorative:** Every visible control must work.
5.  **Native where it matters:** Android uses native Android
    capabilities; Windows integrates with the OS.
6.  **Privacy by default:** Minimize data collection and external
    requests.
7.  **Modular:** Each feature area is independently maintained and
    tested.
8.  **Consistent:** Both apps use a shared logical data model and API
    contract.
9.  **Resilient:** Offline edits are retained and synchronized later.
10. **Accessible:** Keyboard navigation, readable contrast, scalable
    text, and clear feedback.

------------------------------------------------------------------------

# 2. Platforms and technology

## 2.1 Windows desktop

Recommended stack: - Tauri 2 - React - TypeScript - Vite - Tailwind
CSS - shadcn/ui or equivalent accessible component primitives - Zustand
for UI state - TanStack Query where server-style asynchronous state is
useful - Rust for native functionality - SQLite for local persistence -
Axum + Tokio for the LAN service - WebSocket for live sync and transfer
events

The desktop app must support: - standard installed Windows
application; - portable Windows distribution; - system tray; -
configurable global shortcuts; - Windows notifications; -
launch-at-login option; - local file-system access with clear
permissions; - embedded LAN synchronization service.

Keep the UI in React/TypeScript and privileged OS, filesystem, database,
server, and transfer operations in Rust. Do not expose unrestricted
shell execution to the UI.

## 2.2 Android

Recommended stack: - Kotlin - Jetpack Compose - Material 3 - Room /
SQLite - DataStore for preferences - Ktor Client or OkHttp - WorkManager
for deferrable background sync - Android NSD for local service
discovery - CameraX or Android camera intents for QR scanning - ML Kit
Barcode Scanning or a maintained QR library - Android Notification
APIs - Storage Access Framework for user-selected files and folders

Android must be a native application, not a WebView wrapper.

Support current maintained Android SDK tooling. Set `minSdk` based on
the selected dependencies and document the decision. Do not choose an
unnecessarily old SDK.

## 2.3 Shared contracts

Desktop and Android are different implementations, but must share: -
entity identifiers and field semantics; - JSON serialization rules; -
API contracts; - sync event semantics; - conflict-resolution rules; -
transfer protocol; - error codes; - versioning rules.

Use OpenAPI for HTTP endpoints and JSON Schema or equivalent validation
for shared payloads. Keep generated or hand-maintained contract files in
a shared repository directory. Add compatibility tests to ensure both
clients conform.

------------------------------------------------------------------------

# 3. Information architecture and navigation

## 3.1 Desktop navigation

Primary sidebar: 1. Dashboard 2. Bookmarks 3. Tasks 4. Developer Toolbox
5. Clipboard 6. Notes 7. Files 8. Transfers 9. Creative Studio 10.
Translate 11. Devices & Sync 12. Settings

The sidebar must be collapsible. Include a top-level global
search/command palette. Support pinned and recently used tools.

## 3.2 Android navigation

Use a native mobile navigation pattern: - Bottom navigation: Home,
Links, Tasks, Tools, Files. - A navigation drawer or secondary screen
for Notes, Clipboard, Transfers, Creative Studio, Translate, Devices &
Sync, and Settings. - Global search entry point accessible from the top
app bar. - Floating quick-capture action where appropriate.

Do not cram every module into the bottom bar. Maintain clear navigation
hierarchy and Android back behavior.

------------------------------------------------------------------------

# 4. Feature requirements

Priority labels: - **P0:** Required for first complete usable release. -
**P1:** Important, implement after core P0. - **P2:** Optional
extension, but include a working foundation if practical.

## 4.1 Dashboard --- P0

A customizable dashboard with widget cards.

### Built-in widgets

-   Weather: current conditions and forecast.
-   Clock: local time and optional additional time zones.
-   Calendar: upcoming tasks and reminders; do not imply full Google
    Calendar integration.
-   Tasks: today's pending, overdue, and completed counts.
-   Reminders: upcoming reminders.
-   Quick Links: pinned bookmarks.
-   Clipboard: pinned saved snippets.
-   Recent Notes.
-   Recent Files (Windows) and recent Nexus files where supported on
    Android.
-   Device/Sync Status.
-   Countdown: user-defined events.
-   Quick Notes widget.

### Dashboard behavior

-   Add/remove widgets.
-   Drag-and-drop reorder on desktop.
-   Reorder on Android using an accessible edit mode.
-   Supported widget sizes (small, medium, large) where layout permits.
-   Widget-specific settings.
-   Persist layout locally and synchronize user-selected layout
    preferences.
-   Refresh data manually and automatically where suitable.
-   Show loading, empty, stale, offline, and error states.
-   Do not show fabricated sample data in production.

### Weather

Use Open-Meteo as the initial provider where its current terms permit
the intended personal use. - Location selection: manual city/search or
device location with permission. - Current conditions, temperature,
feels-like where available, humidity, wind, precipitation, and
forecast. - Cache last successful result and show its update time. -
Configurable refresh interval. - Handle unavailable network and provider
errors. - Keep provider logic behind an interface so it can be replaced.

## 4.2 Bookmarks --- P0

Capabilities: - Add, edit, delete, open, copy, and favorite a URL. -
Fetch page title and favicon where possible, with manual fallback. -
Description and personal notes. - Folders and nested folders. - Tags. -
Search title, URL, description, and tags. - Filter by folder, tag,
favorite, and creation date. - Recently added and recently opened. -
Duplicate URL detection and merge/keep choice. - Import browser
bookmarks from Netscape HTML bookmark export. - Export bookmarks as HTML
and JSON. - Link Inbox for unsorted saved links. - Optional URL
availability check, explicitly initiated by user.

Android: - Add bookmark manually. - Android share-sheet target: receive
shared URL and text. - Save shared URL to Link Inbox or selected
folder. - Open links in default browser. - Search and organize
bookmarks.

Do not build a browser extension.

## 4.3 Tasks and reminders --- P0

Task fields: - title; - description; - status (inbox, pending,
in-progress, completed, archived); - priority (low, normal, high); - due
date/time; - reminder schedule; - optional project/category; - tags; -
created/updated/completed timestamps; - subtasks; - recurrence rule if
enabled.

Features: - Create/edit/delete/complete/reopen tasks. - Subtasks and
checklists. - Priority and status. - Due date and time. - One or more
reminders per task. - Recurring tasks (daily, weekly, monthly, custom
interval where feasible). - Today, Upcoming, Overdue, Completed, and All
views. - Calendar-style view. - Kanban view on desktop. - Search and
filters. - Snooze reminder. - Notification action to mark complete or
snooze where OS permits. - Task history. - Quick capture from command
palette and Android share actions.

Reminder rules: - Store reminders as persistent database records. -
Schedule native notifications separately on each device. - Synchronize
reminder definitions, not OS notification IDs. - Reconcile scheduled
notifications after sync, app restart, or device reboot. - Respect
Android notification permission and exact-alarm restrictions. - Do not
promise exact delivery if Android or Windows power-management policies
prevent it. - Avoid duplicate notifications by tracking local scheduled
instances.

## 4.4 Developer Toolbox --- P0

Keep the toolbox focused on everyday development utilities. Do not add
advanced cryptographic tools such as HMAC signing, SHA/HMAC workbenches,
or a large security suite.

### JSON and structured data

-   JSON Formatter / Beautifier.
-   JSON Validator with line/column error where available.
-   JSON Minifier.
-   JSON Tree Viewer.
-   JSON to CSV.
-   CSV to JSON.
-   JSON Diff.
-   YAML to JSON and JSON to YAML if a reliable local library is
    available.
-   Copy output and clear/reset actions.

### Date and time

-   Unix timestamp to readable date/time.
-   Date/time to Unix timestamp.
-   Seconds/milliseconds timestamp mode.
-   ISO 8601 formatter/parser.
-   Date difference calculator.
-   Add/subtract days, hours, minutes, seconds.
-   Countdown calculator.
-   UTC/local conversion.
-   Multiple time-zone clock.
-   Time-zone conversion between selected IANA zones.
-   Display daylight-saving changes correctly using a maintained
    time-zone database/library.
-   Clearly show source and destination zones.

### Text, encoding, and web helpers

-   Base64 encode/decode.
-   URL encode/decode.
-   HTML entity encode/decode.
-   JWT decoder: decode and display header/payload only; clearly state
    that decoding does not verify signature or validate authenticity.
-   UUID generator.
-   URL parser and component viewer.
-   User-agent parser if practical.

### Testing and formatting

-   Regex tester with live match highlighting and capture groups.
-   Text diff/compare.
-   HTML formatter.
-   CSS formatter.
-   JavaScript formatter.
-   SQL formatter.
-   HTTP status code reference.
-   Simple REST API tester: method, URL, headers, query parameters,
    request body, response status, headers, body, duration, and request
    history.
-   API tester must warn before sending credentials or data to a remote
    host. Do not log secrets by default.

### Converters

-   Length.
-   Weight.
-   Temperature.
-   Storage units (decimal and binary clearly distinguished).
-   Data transfer speed.
-   Time units.
-   Aspect ratio.
-   Percentage calculator.
-   File transfer time estimator.

### Toolbox UX

-   Each tool has a dedicated view.
-   Search tools from command palette.
-   Favorite tools.
-   Recently used tools.
-   Copy, paste, clear, reset, and swap controls where applicable.
-   Input validation and useful error messages.
-   Local processing by default.
-   Do not send tool input to external services.
-   Persist input history only when the user opts in; provide
    clear-history control.

## 4.5 Clipboard and saved snippets --- P0

Separate two concepts:

### Saved Snippets

-   Manually create/edit/delete snippets.
-   Title and content.
-   Folder and tags.
-   Pin/favorite.
-   Search.
-   One-click copy.
-   Code-language label and syntax highlighting.
-   Text templates with placeholders, e.g. `Hello {name}`.
-   Preview and fill template variables before copying.
-   Synchronize saved snippets across devices.

### Windows Clipboard History --- P1

-   Optional clipboard monitoring, disabled until explicitly enabled.
-   Text and image support only where reliable.
-   Exclusion list for password managers and sensitive applications
    where detectable.
-   Never capture clipboard contents while the user has disabled
    monitoring.
-   Do not capture passwords or OTPs intentionally.
-   Clear history and set retention limit.
-   Explain Windows clipboard limitations.

### Android clipboard limitations

Android restricts background clipboard access. Do not attempt to bypass
OS restrictions. - Support manual saved snippets. - Support copy/paste
while Nexus is in the foreground. - Support Android share-sheet
intake. - Offer a user-triggered "Save clipboard" action when
permitted. - Do not promise unrestricted background clipboard history.

## 4.6 Notes --- P0

-   Plain text and Markdown notes.
-   Markdown preview.
-   Code blocks with syntax highlighting.
-   Folders and tags.
-   Pin notes.
-   Search title and content.
-   Autosave with visible saved status.
-   Created/updated timestamps.
-   Attachments where practical.
-   Link notes to bookmarks and tasks.
-   Export individual note as Markdown.
-   Bulk export notes.
-   Revision history or recoverable recent versions.
-   Synchronize notes between devices.

Avoid implementing a complex block editor in the first release. A
reliable Markdown editor is sufficient.

## 4.7 File Manager --- P1

### Windows

-   Browse drives and folders.
-   Tree navigation.
-   List and grid views.
-   Optional dual-pane layout.
-   Copy, move, rename, delete, create folder.
-   Multi-select.
-   Drag and drop.
-   Sort by name, extension, size, modified date.
-   File properties and metadata.
-   Preview common image/text formats.
-   ZIP create/extract.
-   Bulk rename with preview.
-   Folder size calculation.
-   Find empty folders.
-   Find large files.
-   Duplicate detection using file hashes.
-   Advanced search by filename, extension, size, date, folder, and
    content for supported text formats.
-   Saved searches.
-   Search history.

### Android

-   Use Storage Access Framework and user-granted access.
-   Browse user-selected folders and common media/document locations.
-   List, sort, search, rename, copy, move, and delete where permissions
    allow.
-   Preview supported formats.
-   Do not request broad storage permissions unless truly necessary and
    permitted by Play/Android policy.
-   Show clear permission explanations.

### Safety

-   Confirm destructive operations.
-   Provide undo/recycle-bin behavior where possible.
-   Never silently delete files.
-   Avoid scanning the entire disk by default. Let the user choose
    indexed locations.
-   Search and indexing must be cancellable.

## 4.8 File Transfer --- P0

Bidirectional transfer between paired Windows and Android devices over
LAN.

### Windows to Android

-   Select files and folders where supported.
-   Drag files into transfer window.
-   Choose destination on Android or use a configured receive folder.
-   Show progress, speed, total size, and ETA where calculable.
-   Cancel, retry, and resume.
-   Transfer history.
-   Multiple-file queue.

### Android to Windows

-   Select multiple files using Android system picker.
-   Share files to Nexus.
-   Choose Windows destination or default receive folder.
-   Show progress, speed, and status.
-   Cancel, retry, and resume.

### Transfer protocol requirements

-   Chunked transfer for large files.
-   Configurable chunk size.
-   Transfer job ID.
-   Per-chunk index and integrity validation.
-   Resume from verified completed chunks.
-   SHA-256 final-file integrity verification.
-   Temporary `.part` files until verification succeeds.
-   Atomic rename after successful completion.
-   Handle duplicate filenames safely (ask, rename, or replace with
    explicit confirmation).
-   File size limits configurable.
-   Backpressure and bounded concurrent transfers.
-   Network interruption recovery.
-   Transfer history with clear-history action.
-   No silent overwrite.
-   Explicit approval for incoming transfers by default.
-   Trusted-device auto-accept may be an opt-in setting.

## 4.9 QR tools and sharing --- P0

### QR generator

-   URL.
-   Plain text.
-   Wi-Fi credentials.
-   Contact/vCard.
-   Email and phone where appropriate.
-   Custom colors and error correction where supported.
-   Save/share as PNG or SVG where library supports it.

### QR scanner

-   Camera-based scan on Android.
-   Image-based QR decode on Windows and Android where practical.
-   Display decoded content before opening.
-   Warn about suspicious or non-HTTPS URLs.
-   Never automatically open a scanned URL.

### Device pairing QR

-   Windows generates a short-lived pairing QR.
-   Android scans and displays the intended desktop identity.
-   User confirms pairing on both sides.
-   QR contains only a one-time, expiring pairing token and connection
    information.
-   Permanent credentials are exchanged securely after confirmation.
-   Pairing token expires and is single-use.
-   Device can be revoked from either side.

### File sharing QR

-   Generate a temporary authenticated LAN download URL for a selected
    file.
-   QR contains a short-lived token, not the file bytes or permanent
    credentials.
-   Show expiration and connected-device context.
-   Allow revocation.
-   Only accessible while the host service is running and reachable.

## 4.10 Creative Studio --- P1

### Meme generator

-   Select built-in template or import image.
-   Top/bottom/custom text.
-   Multiple text boxes.
-   Font, size, color, outline, shadow, alignment.
-   Drag and resize text.
-   Stickers and simple shapes.
-   Preview.
-   Export PNG/JPEG/WebP.
-   Save editable project locally.

### Image utilities

-   Crop.
-   Resize.
-   Rotate/flip.
-   Compress.
-   Convert PNG/JPEG/WebP where supported.
-   Screenshot annotation.
-   Add watermark.
-   Simple collage if practical.

### Optional third-party content APIs

-   GIPHY or another supported GIF provider.
-   Pexels or another supported image provider.
-   Integrations must be optional and disabled until configured.
-   Respect current API terms, attribution, rate limits, and key
    security.
-   Do not hardcode API keys.
-   Core meme creation must work offline with local images/templates.

## 4.11 Translation --- P1

Provide a translation module on both platforms.

Features: - Source language selection. - Target language selection. -
Auto-detect where provider supports it. - Swap languages. - Translate
pasted/typed text. - Copy result. - Clear input. - Translation history
with opt-in retention. - Favorite language pairs. - Android share action
to translate selected text. - Text-to-speech only where supported and
useful.

Provider design: - Create a provider abstraction. - Initial simple
option: open Google Translate in the browser/app with the text/language
pair when possible. - Embedded Google translation requires an officially
supported Google Cloud Translation API and user-supplied
credentials/billing. - Do not scrape Google Translate or rely on
undocumented endpoints. - Optionally support Android on-device
translation through ML Kit if compatible and tested; explain model
download and language limitations. - If no provider is configured,
clearly explain that embedded translation is unavailable and offer
external Google Translate. - Never claim translation is offline unless
the selected provider/model actually supports it.

## 4.12 Devices & Sync --- P0

-   Paired device list.
-   Device name and type.
-   Last seen.
-   Connection status.
-   Pair new device.
-   QR pairing.
-   Sync now.
-   Automatic sync toggle.
-   Last successful sync time.
-   Sync progress.
-   Pending changes count.
-   Failed sync details and retry.
-   Unpair/revoke device.
-   Trusted device setting.
-   Network endpoint information for troubleshooting.
-   No cloud account.

## 4.13 Global search and command palette --- P0

Windows: - Configurable global shortcut; default `Ctrl+Space` unless it
conflicts with system/app shortcuts. - Search bookmarks, tasks, notes,
snippets, developer tools, settings, and recent Nexus items. - Quick
actions.

Android: - Search accessible from top app bar and keyboard shortcut
where supported.

Commands: - `json` opens JSON formatter. - `timezone` opens time-zone
converter. - `task Buy milk` creates task. -
`bookmark https://example.com` creates bookmark. - `note Project ideas`
creates note. - `qr https://example.com` generates QR. -
`translate Hello` opens translation with text. - `sync` starts sync. -
`transfer` opens transfer screen.

Use a command registry so new modules can register commands. Search must
be fast and local.

## 4.14 Windows system tray and shortcuts --- P0

System tray menu: - Open Nexus. - Quick-add task. - Quick-add note. -
Open saved clipboard. - Open command palette. - Start transfer. - Sync
now. - Show device status. - Quit Nexus.

Other: - Minimize to tray. - Optional start with Windows. - Configurable
global shortcuts. - Shortcut conflict detection. - Notifications. -
Portable and installed modes. - Clean exit that stops server and
transfer jobs safely.

## 4.15 Custom dashboard widgets and plugin foundation --- P1/P2

Widget system: - Widget manifest with ID, name, version, size
constraints, settings schema. - Add/remove/reorder/resize. - Per-widget
settings. - Error boundary so one widget cannot crash the dashboard. -
Built-in widgets first.

Plugin foundation: - Start with built-in modules and declarative
manifests. - Do not permit arbitrary unrestricted native code. - Future
JavaScript plugins must run in a sandbox with explicit capabilities. -
Permissions for network, files, notifications, and storage. - User
approval and disable/remove controls. - Desktop-first plugin execution;
Android may display compatible declarative widgets/tools later. - Do not
let plugins access secrets or unrestricted databases.

------------------------------------------------------------------------

# 5. Design system

## Visual direction

-   Modern, dark, minimal, premium.
-   Deep charcoal background, slightly elevated surfaces.
-   Indigo/violet accent (configurable).
-   Muted semantic success/warning/error colors.
-   Inter or system font.
-   Lucide-style consistent icons.
-   Rounded corners approximately 10--14 px.
-   Subtle transitions; avoid excessive animation.
-   Dense but readable utility layouts.
-   Dark, light, and system themes; dark is default.

## Desktop layout

-   Collapsible left sidebar.
-   Top search/command entry.
-   Main content region.
-   Optional contextual right panel.
-   Resizable panels where useful.
-   System tray quick access.
-   Responsive behavior for smaller windows.

## Android layout

-   Native Material 3 foundation with Nexus visual identity.
-   Bottom navigation for main destinations.
-   Secondary navigation for less-used modules.
-   Native dialogs, bottom sheets, permission prompts, and share flows.
-   Edge-to-edge layout.
-   Support phone and tablet widths.
-   Follow Android accessibility and back-navigation conventions.

## Shared UX rules

-   Every screen has loading, empty, success, and error states as
    applicable.
-   Destructive actions require confirmation.
-   Use snackbars/toasts for lightweight feedback.
-   No fake data outside development/demo mode.
-   Preserve user input if an operation fails.
-   Provide clear offline/sync indicators.
-   Keyboard navigation on Windows.
-   TalkBack-compatible labels on Android.
-   Avoid tiny text and low contrast.

------------------------------------------------------------------------

# 6. Architecture

## 6.1 High-level topology

Windows is the LAN sync host. Android is a paired client.

-   Each device has its own local SQLite database.
-   Windows runs an embedded Axum service when Nexus is active and LAN
    sync is enabled.
-   Android discovers the Windows service using mDNS/DNS-SD through
    Android NSD.
-   Pairing is initiated by scanning a short-lived QR code.
-   Paired devices communicate over authenticated encrypted HTTPS.
-   WebSocket provides live status/change notifications.
-   Data sync uses versioned change records and per-device cursors.
-   File transfer uses separate chunked endpoints.
-   No cloud server is required.

Important limitations: - Devices must be on a mutually reachable local
network. - Windows must be awake and Nexus's sync service must be
running. - Guest Wi-Fi/client isolation may prevent device discovery or
communication. - Android background execution is restricted. Use
WorkManager and foreground service only for user-visible long transfers
where required and permitted. - Do not claim sync works while the host
PC is asleep or unreachable.

## 6.2 Desktop modules

-   React UI: screens, forms, dashboard, command palette.
-   Rust commands: safe bridge between UI and native capabilities.
-   Repository/data layer: SQLite operations.
-   LAN service: Axum HTTP and WebSocket.
-   Sync engine: change log, cursors, conflict handling.
-   Transfer engine: chunking, resume, hashing, file placement.
-   OS integration: tray, shortcuts, notifications, autostart.
-   File service: safe filesystem operations.
-   Plugin/widget registry: manifests and capability checks.

## 6.3 Android modules

Use a maintainable layered architecture: - `ui`: Compose screens and
reusable components. - `navigation`: routes and navigation state. -
`domain`: use cases and business rules. - `data`: repositories. -
`database`: Room entities, DAOs, migrations. - `network`: HTTP/WebSocket
client. - `sync`: pairing, discovery, sync worker, conflict handling. -
`transfer`: upload/download/resume. - `notifications`: reminder
scheduling. - `platform`: share receiver, SAF, QR/camera integrations. -
`settings`: DataStore and preferences.

## 6.4 Sync protocol

Use explicit protocol versioning, e.g. `/api/v1/`.

Example endpoints (refine during implementation):

``` text
GET    /api/v1/health
GET    /api/v1/info
GET    /api/v1/devices
POST   /api/v1/pair/start
POST   /api/v1/pair/confirm
DELETE /api/v1/devices/{deviceId}

POST   /api/v1/sync/push
GET    /api/v1/sync/pull?cursor={cursor}
POST   /api/v1/sync/ack
GET    /api/v1/sync/status
WS     /api/v1/events

POST   /api/v1/transfers
GET    /api/v1/transfers/{transferId}
PUT    /api/v1/transfers/{transferId}/chunks/{chunkIndex}
GET    /api/v1/transfers/{transferId}/chunks
POST   /api/v1/transfers/{transferId}/complete
POST   /api/v1/transfers/{transferId}/cancel
```

All endpoints require appropriate authentication after pairing. Pairing
endpoints use strict rate limits and short-lived tokens.

### Data synchronization model

Use a change-log-based approach: - Every synchronized mutation creates a
change record. - Each change has a globally unique change ID, entity
type, entity ID, operation, origin device, entity revision/version,
payload, and creation time. - Each device stores the last acknowledged
cursor. - Pull returns changes after the cursor. - Push submits local
changes with idempotency identifiers. - Acknowledgements advance cursors
only after successful local commit. - Retries must be idempotent. -
Tombstones represent deletions. - Keep a bounded change history and
compact only when all active devices have safely acknowledged or have
been explicitly reset.

Do not rely only on wall-clock timestamps for ordering. Device clocks
can be wrong. Use server-assigned sequence numbers/change cursors for
the Windows host's change stream, while retaining timestamps for display
and audit.

### Conflict resolution

-   Different entities edited independently: merge automatically.
-   Different fields changed on the same entity: field-level merge where
    safe.
-   Same field changed on both devices: preserve both versions and
    create a conflict record.
-   Deletion versus edit: do not silently discard either; preserve
    conflict and require resolution.
-   Notes: prefer revision snapshots and a user-visible conflict copy
    over destructive text merging.
-   Tasks: field-level merge for independent fields; conflict on
    incompatible status/date changes where needed.
-   Bookmarks: field-level merge where safe.
-   Provide a Conflict Resolution screen.

Every synchronized entity should have: - `id` (UUID); - `created_at`; -
`updated_at`; - `origin_device_id`; - `revision` or version; -
`deleted_at` nullable; - `last_change_id` or equivalent.

### Pairing and security

-   QR pairing token is short-lived, single-use, and scoped only to
    pairing.
-   Require confirmation on both devices.
-   Exchange device identity and credentials securely.
-   Issue unique revocable credential per device.
-   Store credentials in Windows protected storage and Android
    Keystore-backed storage.
-   Use HTTPS with a certificate identity/fingerprint pinned during
    pairing.
-   Do not disable TLS certificate validation.
-   Protect against replay, unauthorized LAN clients, brute-force
    pairing, and token leakage.
-   Rate-limit pairing attempts.
-   Do not expose the service to public interfaces by default.
-   Windows Firewall guidance must restrict access to private networks.
-   Allow device revocation.
-   Log security events without logging tokens or private content.
-   No permanent secrets in QR codes.

### Network discovery

-   Windows advertises a Nexus service using mDNS/DNS-SD.
-   Android uses NSD to discover it.
-   Provide manual IP/port entry as a fallback.
-   Handle changing IP addresses.
-   Do not assume all routers allow multicast discovery.
-   Show a clear troubleshooting message for guest Wi-Fi/client
    isolation.
-   Keep LAN server disabled until user enables sync or pairs a device.

## 6.5 File transfer protocol

-   Create transfer job with metadata.
-   Negotiate chunk size and transfer direction.
-   Transfer chunks with indexes and checksums.
-   Persist completed chunk indexes.
-   Resume after interruption.
-   Verify final SHA-256.
-   Write to a temporary file.
-   Atomically move/rename to final destination only after verification.
-   Prevent path traversal and unsafe destination paths.
-   Sanitize filenames.
-   Never overwrite without user policy/confirmation.
-   Enforce configurable size and concurrency limits.
-   Support cancel and cleanup.
-   Keep progress events available to both UIs.

Use a foreground service on Android only when required for an active
user-visible transfer. Explain notification permission and OS behavior.

------------------------------------------------------------------------

# 7. Database schema

Use SQLite on Windows and Room/SQLite on Android. Use UUID text
identifiers consistently. Store timestamps in UTC ISO-8601 or integer
epoch milliseconds consistently; choose one convention and document it.
Prefer integer epoch milliseconds for internal storage and convert at UI
boundaries.

## 7.1 Shared entities

### `bookmarks`

``` sql
id TEXT PRIMARY KEY,
title TEXT NOT NULL,
url TEXT NOT NULL,
description TEXT,
notes TEXT,
folder_id TEXT,
is_favorite INTEGER NOT NULL DEFAULT 0,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL,
origin_device_id TEXT,
revision INTEGER NOT NULL DEFAULT 1,
deleted_at INTEGER
```

### `bookmark_folders`

``` sql
id TEXT PRIMARY KEY,
name TEXT NOT NULL,
parent_id TEXT,
sort_order INTEGER NOT NULL DEFAULT 0,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL,
revision INTEGER NOT NULL DEFAULT 1,
deleted_at INTEGER
```

### `tasks`

``` sql
id TEXT PRIMARY KEY,
title TEXT NOT NULL,
description TEXT,
status TEXT NOT NULL,
priority TEXT NOT NULL,
due_at INTEGER,
project_id TEXT,
completed_at INTEGER,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL,
origin_device_id TEXT,
revision INTEGER NOT NULL DEFAULT 1,
deleted_at INTEGER
```

### `subtasks`

``` sql
id TEXT PRIMARY KEY,
task_id TEXT NOT NULL,
title TEXT NOT NULL,
is_completed INTEGER NOT NULL DEFAULT 0,
sort_order INTEGER NOT NULL DEFAULT 0,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL,
revision INTEGER NOT NULL DEFAULT 1,
deleted_at INTEGER
```

### `reminders`

``` sql
id TEXT PRIMARY KEY,
task_id TEXT,
title TEXT,
remind_at INTEGER NOT NULL,
repeat_rule TEXT,
enabled INTEGER NOT NULL DEFAULT 1,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL,
revision INTEGER NOT NULL DEFAULT 1,
deleted_at INTEGER
```

### `notes`

``` sql
id TEXT PRIMARY KEY,
title TEXT NOT NULL,
content TEXT NOT NULL,
format TEXT NOT NULL DEFAULT 'markdown',
folder_id TEXT,
is_pinned INTEGER NOT NULL DEFAULT 0,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL,
origin_device_id TEXT,
revision INTEGER NOT NULL DEFAULT 1,
deleted_at INTEGER
```

### `snippets`

``` sql
id TEXT PRIMARY KEY,
title TEXT NOT NULL,
content TEXT NOT NULL,
language TEXT,
folder_id TEXT,
is_pinned INTEGER NOT NULL DEFAULT 0,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL,
revision INTEGER NOT NULL DEFAULT 1,
deleted_at INTEGER
```

### `tags`

``` sql
id TEXT PRIMARY KEY,
name TEXT NOT NULL UNIQUE,
created_at INTEGER NOT NULL
```

### `item_tags`

``` sql
item_id TEXT NOT NULL,
item_type TEXT NOT NULL,
tag_id TEXT NOT NULL,
PRIMARY KEY(item_id, item_type, tag_id)
```

### `projects`

``` sql
id TEXT PRIMARY KEY,
name TEXT NOT NULL,
description TEXT,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL,
revision INTEGER NOT NULL DEFAULT 1,
deleted_at INTEGER
```

### `attachments`

``` sql
id TEXT PRIMARY KEY,
owner_type TEXT NOT NULL,
owner_id TEXT NOT NULL,
filename TEXT NOT NULL,
mime_type TEXT,
local_path TEXT,
file_size INTEGER,
sha256 TEXT,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL,
deleted_at INTEGER
```

### `dashboard_layouts`

``` sql
id TEXT PRIMARY KEY,
device_scope TEXT NOT NULL,
name TEXT NOT NULL,
is_active INTEGER NOT NULL DEFAULT 0,
layout_json TEXT NOT NULL,
updated_at INTEGER NOT NULL,
revision INTEGER NOT NULL DEFAULT 1
```

### `tool_favorites`

``` sql
tool_id TEXT PRIMARY KEY,
sort_order INTEGER NOT NULL DEFAULT 0,
created_at INTEGER NOT NULL
```

### `settings`

``` sql
key TEXT PRIMARY KEY,
value_json TEXT NOT NULL,
updated_at INTEGER NOT NULL
```

### `devices`

``` sql
id TEXT PRIMARY KEY,
device_name TEXT NOT NULL,
device_type TEXT NOT NULL,
paired_at INTEGER NOT NULL,
last_seen INTEGER,
credential_reference TEXT NOT NULL,
is_trusted INTEGER NOT NULL DEFAULT 0,
revoked_at INTEGER
```

### `sync_changes`

``` sql
change_id TEXT PRIMARY KEY,
server_sequence INTEGER,
entity_type TEXT NOT NULL,
entity_id TEXT NOT NULL,
operation TEXT NOT NULL,
origin_device_id TEXT NOT NULL,
revision INTEGER NOT NULL,
payload_json TEXT,
created_at INTEGER NOT NULL
```

### `sync_cursors`

``` sql
device_id TEXT PRIMARY KEY,
last_acked_sequence INTEGER NOT NULL DEFAULT 0,
last_sync_at INTEGER
```

### `sync_conflicts`

``` sql
id TEXT PRIMARY KEY,
entity_type TEXT NOT NULL,
entity_id TEXT NOT NULL,
local_payload TEXT NOT NULL,
remote_payload TEXT NOT NULL,
created_at INTEGER NOT NULL,
resolved_at INTEGER,
resolution TEXT
```

### `transfer_jobs`

``` sql
id TEXT PRIMARY KEY,
direction TEXT NOT NULL,
device_id TEXT NOT NULL,
filename TEXT NOT NULL,
mime_type TEXT,
file_size INTEGER NOT NULL,
sha256 TEXT,
status TEXT NOT NULL,
bytes_transferred INTEGER NOT NULL DEFAULT 0,
destination_path TEXT,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL
```

### `transfer_chunks`

``` sql
id TEXT PRIMARY KEY,
transfer_id TEXT NOT NULL,
chunk_index INTEGER NOT NULL,
chunk_size INTEGER NOT NULL,
checksum TEXT,
status TEXT NOT NULL,
UNIQUE(transfer_id, chunk_index)
```

### `saved_searches`

``` sql
id TEXT PRIMARY KEY,
name TEXT NOT NULL,
query_json TEXT NOT NULL,
created_at INTEGER NOT NULL,
updated_at INTEGER NOT NULL
```

### `translations`

``` sql
id TEXT PRIMARY KEY,
source_language TEXT,
target_language TEXT NOT NULL,
source_text TEXT NOT NULL,
translated_text TEXT,
provider TEXT NOT NULL,
created_at INTEGER NOT NULL
```

### `clipboard_history`

Desktop-only, optional and disabled by default:

``` sql
id TEXT PRIMARY KEY,
content_type TEXT NOT NULL,
text_content TEXT,
file_path TEXT,
source_app TEXT,
created_at INTEGER NOT NULL,
expires_at INTEGER
```

Add appropriate indexes for: - bookmarks URL/title/folder; - tasks
status/due date/priority; - notes title and full-text search; - snippets
title/content; - sync sequence and entity; - transfer status/device; -
tags and relation tables.

Use SQLite FTS5 for full-text search where available. Implement
migrations and test upgrades from previous schema versions. Do not drop
user data during migrations.

------------------------------------------------------------------------

# 8. Repository structure

Use a monorepo:

``` text
nexus/
├── apps/
│   ├── desktop/
│   │   ├── src/
│   │   │   ├── app/
│   │   │   ├── components/
│   │   │   ├── layouts/
│   │   │   ├── navigation/
│   │   │   ├── modules/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── bookmarks/
│   │   │   │   ├── tasks/
│   │   │   │   ├── developer/
│   │   │   │   ├── clipboard/
│   │   │   │   ├── notes/
│   │   │   │   ├── files/
│   │   │   │   ├── transfers/
│   │   │   │   ├── qr/
│   │   │   │   ├── creative/
│   │   │   │   ├── translate/
│   │   │   │   ├── devices/
│   │   │   │   └── settings/
│   │   │   ├── command-palette/
│   │   │   ├── hooks/
│   │   │   ├── stores/
│   │   │   └── styles/
│   │   └── src-tauri/
│   │       ├── src/
│   │       │   ├── commands/
│   │       │   ├── database/
│   │       │   ├── sync_server/
│   │       │   ├── sync_engine/
│   │       │   ├── pairing/
│   │       │   ├── file_transfer/
│   │       │   ├── file_manager/
│   │       │   ├── system_tray/
│   │       │   ├── shortcuts/
│   │       │   ├── notifications/
│   │       │   └── main.rs
│   │       └── migrations/
│   └── android/
│       └── app/src/
│           ├── main/
│           │   ├── java/.../nexus/
│           │   │   ├── app/
│           │   │   ├── core/
│           │   │   ├── data/
│           │   │   ├── database/
│           │   │   ├── domain/
│           │   │   ├── network/
│           │   │   ├── sync/
│           │   │   ├── transfer/
│           │   │   ├── notifications/
│           │   │   ├── platform/
│           │   │   ├── navigation/
│           │   │   └── feature/
│           │   │       ├── dashboard/
│           │   │       ├── bookmarks/
│           │   │       ├── tasks/
│           │   │       ├── developer/
│           │   │       ├── clipboard/
│           │   │       ├── notes/
│           │   │       ├── files/
│           │   │       ├── transfers/
│           │   │       ├── qr/
│           │   │       ├── creative/
│           │   │       ├── translate/
│           │   │       ├── devices/
│           │   │       └── settings/
│           │   └── res/
│           └── test/
├── shared/
│   ├── api/
│   ├── schemas/
│   ├── fixtures/
│   └── docs/
├── docs/
│   ├── PRODUCT_SPEC.md
│   ├── ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   ├── API_SPECIFICATION.md
│   ├── SYNC_PROTOCOL.md
│   ├── FILE_TRANSFER_PROTOCOL.md
│   ├── SECURITY.md
│   ├── DESIGN_SYSTEM.md
│   ├── DEVELOPMENT_ROADMAP.md
│   └── IMPLEMENTATION_STATUS.md
├── scripts/
├── tests/
├── .env.example
├── README.md
└── LICENSE
```

Adjust package names and exact directory names to the generated project
conventions, but preserve modular boundaries.

------------------------------------------------------------------------

# 9. Build, packaging, and release requirements

## Windows

Produce: - standard installer (MSI or NSIS, depending on Tauri setup); -
portable executable/package; - versioned release artifacts; -
application icon and metadata; - first-run setup; - database location
documentation; - backup/export command.

Portable mode: - Detect portable mode safely. - Store data in a
documented portable data directory beside the executable only when
writable and safe. - Otherwise use standard user application data
directory. - Never lose data when switching between portable and
installed builds. - Provide an explicit data migration/import option.

## Android

Produce: - debug APK for development; - signed release APK; - AAB only
if later needed; - versioned build artifacts; - clear permission
explanations; - backup/export option where practical.

## First-run setup

-   Welcome screen.
-   Choose app name/device name.
-   Theme selection.
-   Optional weather location.
-   Explain LAN sync.
-   Pair device action.
-   No forced account creation.
-   No forced API key setup.
-   No fake connected-device state.

------------------------------------------------------------------------

# 10. Development roadmap and acceptance criteria

Implement in the following order. Continue through all phases; do not
stop after planning.

## Phase 0 --- Repository and foundation

-   Create monorepo and documentation.
-   Scaffold Tauri desktop.
-   Scaffold Kotlin/Compose Android.
-   Establish design tokens and common visual language.
-   Set up SQLite/Room migrations.
-   Define API and shared schemas.
-   Add CI/build scripts where practical.

Acceptance: - Both applications compile and launch. - Navigation shell
exists. - Database migrations run. - No placeholder-only architecture.

## Phase 1 --- Desktop core

-   Dashboard.
-   Bookmarks.
-   Tasks and reminders.
-   Settings.
-   Local persistence.
-   Global search/command palette.

Acceptance: - Create/edit/delete data and restart app without losing
it. - Search finds records. - Dashboard widgets persist their layout.

## Phase 2 --- Developer toolbox

Implement every P0 developer tool in section 4.4. - Unit tests for
parsers, converters, date/time and encoding. - Test invalid input. -
Test daylight-saving and multiple time zones. - Test large JSON safely.

Acceptance: - Tools produce correct results and useful validation
errors. - No external service is required for core developer tools.

## Phase 3 --- Clipboard, notes, Windows integration

-   Saved snippets.
-   Notes and Markdown.
-   System tray.
-   Global shortcuts.
-   Windows notifications.
-   Launch-at-login.
-   Installer and portable mode.

Acceptance: - Tray actions work. - Shortcuts can be changed. -
Notifications can be tested. - Installed and portable builds preserve
data safely.

## Phase 4 --- Sync service and pairing

-   Axum LAN server.
-   mDNS advertisement.
-   Android NSD discovery.
-   Manual address fallback.
-   QR pairing.
-   Authentication and revocation.
-   Sync push/pull.
-   WebSocket status.
-   Offline queue.
-   Tombstones.
-   Conflict records and resolution UI.

Acceptance: 1. Pair a real Android phone with Windows. 2. Create
bookmark on Windows and receive it on Android. 3. Edit on Android and
receive update on Windows. 4. Disconnect network, edit on both devices,
reconnect, and resolve conflicts without data loss. 5. Revoke a device
and confirm it can no longer access the service.

## Phase 5 --- Android companion

-   Native dashboard.
-   Bookmarks and share-sheet intake.
-   Tasks and reminders.
-   Developer utilities.
-   Saved snippets.
-   Notes.
-   Settings.
-   Device pairing and sync status.

Acceptance: - Android features persist locally. - App works when desktop
is unavailable. - Changes queue and sync later. - Notifications respect
Android permission and scheduling limits.

## Phase 6 --- File transfer and QR

-   Bidirectional transfer.
-   Chunking and resume.
-   Integrity verification.
-   Transfer queue/history.
-   QR generator/scanner.
-   Temporary QR file links.
-   Pairing QR.

Acceptance: - Send small and large files both directions. - Interrupt a
transfer and resume it. - Verify final file hash. - Test duplicate
filenames and no-overwrite behavior. - Reject unpaired or revoked
devices. - Expired QR tokens cannot be reused.

## Phase 7 --- File manager and Creative Studio

-   Windows file manager.
-   Android SAF file browsing.
-   Advanced search.
-   Duplicate detection.
-   Meme generator.
-   Image utilities.
-   Optional third-party API integrations.

Acceptance: - File operations are safe and confirmed. - Search is
cancellable. - Meme export works locally without API credentials.

## Phase 8 --- Translation, weather, widgets, plugins

-   Weather provider.
-   Translation provider abstraction.
-   External Google Translate handoff.
-   Optional officially supported API integration.
-   Widget management.
-   Plugin manifest and permission foundation.

Acceptance: - Weather shows cached data and clear offline state. -
Translation does not use unofficial scraping. - Widget errors do not
crash the dashboard. - Untrusted plugins cannot execute unrestricted
code.

## Phase 9 --- Hardening and release

-   Full integration tests.
-   Security review.
-   Database migration tests.
-   Backup and restore.
-   Performance checks.
-   Accessibility checks.
-   Crash/error handling.
-   Release documentation.
-   Windows installer and portable package.
-   Android release APK.

Acceptance: - All P0 flows work end-to-end. - No critical data-loss
bugs. - No hardcoded secrets. - No unhandled destructive operations. -
Both platforms build from documented clean setup instructions.

------------------------------------------------------------------------

# 11. Testing requirements

## Unit tests

-   JSON formatting/validation.
-   Date/time conversion.
-   Time-zone conversion and daylight-saving behavior.
-   Regex handling.
-   URL encoding/decoding.
-   Unit conversions.
-   Bookmark validation.
-   Task recurrence calculations.
-   Sync merge rules.
-   Transfer chunk calculations.
-   Filename/path validation.

## Integration tests

-   SQLite repositories.
-   Room repositories.
-   API authentication.
-   Pairing token expiration.
-   Push/pull idempotency.
-   Tombstone propagation.
-   Conflict creation/resolution.
-   Transfer resume and integrity verification.
-   Notification scheduling reconciliation.

## End-to-end tests

-   Add bookmark on desktop, observe on Android.
-   Add task on Android, observe on desktop.
-   Edit note on both offline, reconnect and resolve.
-   Pair and revoke device.
-   Transfer file both directions.
-   Interrupt and resume file transfer.
-   Restore backup.
-   Test installed and portable desktop data paths.

Use mock network services for automated tests and real-device manual
testing for LAN, notifications, camera, and file access.

------------------------------------------------------------------------

# 12. Security and privacy requirements

-   No mandatory user account.
-   No telemetry or analytics by default.
-   No advertising.
-   No cloud sync.
-   No secrets in source control.
-   Use OS secure storage for credentials.
-   HTTPS for paired LAN connections.
-   Pairing tokens expire and are single-use.
-   Device revocation supported.
-   File paths validated against traversal.
-   Incoming file transfer requires approval by default.
-   Destructive file actions require confirmation.
-   API tester does not persist secrets by default.
-   JWT decoder must clearly say it does not verify signatures.
-   Clipboard monitoring is opt-in.
-   Sensitive clipboard exclusions supported where feasible.
-   Network integrations are clearly identified.
-   Provide export and delete controls.
-   Keep logs free of passwords, tokens, private note content, and
    clipboard content.

------------------------------------------------------------------------

# 13. Documentation deliverables

Maintain these files throughout development:

-   `README.md` --- overview and quick start.
-   `docs/PRODUCT_SPEC.md` --- product features.
-   `docs/ARCHITECTURE.md` --- components and boundaries.
-   `docs/DATABASE_SCHEMA.md` --- entities and migrations.
-   `docs/API_SPECIFICATION.md` --- endpoints and schemas.
-   `docs/SYNC_PROTOCOL.md` --- pairing, sync, conflict handling.
-   `docs/FILE_TRANSFER_PROTOCOL.md` --- transfer lifecycle and
    chunking.
-   `docs/SECURITY.md` --- threat model and protections.
-   `docs/DESIGN_SYSTEM.md` --- tokens and components.
-   `docs/DEVELOPMENT_ROADMAP.md` --- milestones.
-   `docs/IMPLEMENTATION_STATUS.md` --- actual completed/remaining work.
-   `docs/TROUBLESHOOTING.md` --- LAN, firewall, pairing, build and
    permission issues.

Update docs when behavior changes. Do not leave documentation describing
features that are not implemented.

------------------------------------------------------------------------

# 14. Agent execution protocol

At the beginning of every coding session: 1. Read this specification. 2.
Read `docs/IMPLEMENTATION_STATUS.md`. 3. Inspect Git status and current
code. 4. Identify the smallest useful next task. 5. State the files and
behavior you intend to change. 6. Implement without unrelated
refactoring. 7. Run builds and tests. 8. Fix regressions. 9. Update
status and docs. 10. Summarize tested behavior and remaining issues.

For complex tasks, split work by platform or module, but do not have
multiple agents edit the same files simultaneously. The shared API
contract and database semantics must be agreed before parallel
desktop/Android implementation.

Do not use mock implementations in production paths. If an external
provider is not configured, show an honest unavailable/configuration
state and preserve local functionality.

When a feature is blocked by an OS restriction, implement a compliant
alternative and document it.

------------------------------------------------------------------------

# 15. Final product acceptance checklist

## Windows desktop

-   [ ] Modern dark/light/system theme.
-   [ ] Dashboard with configurable widgets.
-   [ ] Weather integration.
-   [ ] Bookmarks and folders.
-   [ ] Tasks, subtasks, recurring tasks, reminders.
-   [ ] Developer toolbox.
-   [ ] Saved snippets and optional clipboard history.
-   [ ] Notes and Markdown.
-   [ ] File manager and advanced search.
-   [ ] File transfer screen.
-   [ ] QR generator/scanner.
-   [ ] Meme/image tools.
-   [ ] Translation module.
-   [ ] Global search and command palette.
-   [ ] Configurable shortcuts.
-   [ ] System tray.
-   [ ] LAN sync host.
-   [ ] Device pairing and revocation.
-   [ ] Installer and portable build.
-   [ ] Backup and restore.

## Android companion

-   [ ] Native Jetpack Compose UI.
-   [ ] Dashboard and widgets.
-   [ ] Bookmarks and Android share-sheet intake.
-   [ ] Tasks and local notifications.
-   [ ] Developer toolbox.
-   [ ] Saved snippets and clipboard actions.
-   [ ] Notes and Markdown.
-   [ ] File browsing using SAF.
-   [ ] Send and receive files.
-   [ ] QR generator and scanner.
-   [ ] Device pairing and LAN sync.
-   [ ] Translation.
-   [ ] Settings and theme.
-   [ ] Offline operation and queued sync.
-   [ ] Backup/export.

## Cross-device

-   [ ] QR pairing.
-   [ ] Authenticated encrypted LAN connection.
-   [ ] Device discovery and manual connection fallback.
-   [ ] Bidirectional bookmarks sync.
-   [ ] Bidirectional tasks/reminders sync.
-   [ ] Bidirectional notes sync.
-   [ ] Saved snippets sync.
-   [ ] Conflict detection and resolution.
-   [ ] Tombstone/deletion propagation.
-   [ ] Bidirectional file transfer.
-   [ ] Resumable transfers.
-   [ ] SHA-256 integrity verification.
-   [ ] Device revocation.
-   [ ] No mandatory cloud dependency.

------------------------------------------------------------------------

## Final instruction

Build Nexus as a real, maintainable personal software product.
Prioritize correctness, reliability, data safety, and useful workflows
over rushing through screens.

Do not stop at a prototype, architecture document, or partial MVP unless
blocked by a genuine external dependency. Implement the full feature
scope in the roadmap, test each milestone, and keep the implementation
status accurate.

The first working vertical slice must demonstrate local persistence on
both platforms and successful bookmark synchronization between a real
Windows desktop and Android device. Then continue through the remaining
phases until the acceptance checklist is complete.
