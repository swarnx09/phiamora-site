#!/bin/sh
# writes public/firebase-config.js from FIREBASE_* env vars if all four are set
set -eu
n=0
for v in FIREBASE_API_KEY FIREBASE_AUTH_DOMAIN FIREBASE_PROJECT_ID FIREBASE_APP_ID; do
  eval "val=\${$v:-}"
  if [ -n "$val" ]; then
    n=$((n+1))
    case "$val" in *[!A-Za-z0-9._:-]*) echo "Unexpected characters in $v" >&2; exit 1;; esac
  fi
done
if [ "$n" -eq 4 ]; then
  cat > public/firebase-config.js <<CFG
window.FIREBASE_CONFIG = { apiKey: "$FIREBASE_API_KEY", authDomain: "$FIREBASE_AUTH_DOMAIN", projectId: "$FIREBASE_PROJECT_ID", appId: "$FIREBASE_APP_ID" };
CFG
  echo "firebase-config.js written from environment variables ($FIREBASE_PROJECT_ID)"
elif [ "$n" -eq 0 ]; then
  if grep -q '"REPLACE"' public/firebase-config.js; then echo "public/firebase-config.js has no Firebase values and no FIREBASE_* variables are set" >&2; exit 1; fi
  echo "Using Firebase values from public/firebase-config.js"
else
  echo "Only $n of the 4 FIREBASE_* variables are set. Set all four, or none." >&2; exit 1
fi
