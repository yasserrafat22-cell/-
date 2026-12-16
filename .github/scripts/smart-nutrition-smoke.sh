#!/usr/bin/env bash
# Installs the test APK on the running emulator, launches it, and fails if the
# app crashes or is not running after startup. Saves a screenshot and logcat.
set -u
APK="$1"; OUT="$2"; PKG=com.smartnutrition.app
mkdir -p "$OUT"
adb wait-for-device
adb install -r "$APK" || exit 1
adb logcat -c
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1 >/dev/null
sleep 30
adb exec-out screencap -p > "$OUT/launch-30s.png"
adb shell uiautomator dump /sdcard/ui.xml >/dev/null 2>&1 && adb pull /sdcard/ui.xml "$OUT/ui.xml" >/dev/null 2>&1
echo "--- On-screen text ---"; grep -o 'text="[^"]\+"' "$OUT/ui.xml" 2>/dev/null | head -40
adb logcat -d > "$OUT/logcat.txt"
adb logcat -d -b crash > "$OUT/crash.txt"
if ! adb shell pidof "$PKG" >/dev/null; then
  echo "::error::App process is not running 30 s after launch"; tail -80 "$OUT/logcat.txt"; exit 1
fi
if grep -q "$PKG" "$OUT/crash.txt"; then
  echo "::error::Crash recorded for $PKG"; cat "$OUT/crash.txt"; exit 1
fi
if grep -E "ReactNativeJS.*(Error|Exception)" "$OUT/logcat.txt"; then
  echo "::error::JavaScript error in logcat"; exit 1
fi
echo "Smoke test passed: app running, no crash, no JS errors."
