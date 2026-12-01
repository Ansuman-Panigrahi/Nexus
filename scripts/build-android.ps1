$ErrorActionPreference = "Stop"
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
$gradleBin = "$env:LOCALAPPDATA\Gradle\gradle-8.11.1\bin"
if (Test-Path $gradleBin) {
    $env:PATH = "$gradleBin;$env:PATH"
}

Write-Host "Building Nexus Android APK..." -ForegroundColor Cyan
Push-Location "$PSScriptRoot\..\apps\android"
try {
    if (Test-Path ".\gradlew.bat") {
        .\gradlew.bat assembleDebug
    } elseif (Get-Command gradle -ErrorAction SilentlyContinue) {
        gradle assembleDebug
    } else {
        Write-Error "Neither gradlew.bat nor Gradle 8.11.1 was found."
    }
    Write-Host "Android APK build complete! Output: apps/android/app/build/outputs/apk/debug/" -ForegroundColor Green
} finally {
    Pop-Location
}
