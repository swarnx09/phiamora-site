#!/bin/sh
# Writes public/firebase-config.js from environment variables (Netlify: Site configuration → Environment variables).
set -eu
for v in FIREBASE_API_KEY FIREBASE_AUTH_DOMAIN FIREBASE_PROJECT_ID FIREBASE_APP_ID; do
  eval "val=\${$v:-}"
  if [ -z "$val" ]; then echo "Missing environment variable $v" >&2; exit 1; fi
  case "$val" in *[!A-Za-z0-9._:-]*) echo "Unexpected characters in $v" >&2; exit 1;; esac
done
cat > public/firebase-config.js <<CFG
window.FIREBASE_CONFIG = { apiKey: "$FIREBASE_API_KEY", authDomain: "$FIREBASE_AUTH_DOMAIN", projectId: "$FIREBASE_PROJECT_ID", appId: "$FIREBASE_APP_ID" };
CFG
echo "firebase-config.js written for project $FIREBASE_PROJECT_ID"
