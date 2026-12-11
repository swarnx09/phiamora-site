# phiamora.com

Static site on Firebase Hosting. Content lives in Firestore and is edited from `/admin`.

```
public/            site + admin (served as-is after build)
scripts/build.sh   minifies js/css/html before deploy
firestore.rules    database rules
firebase.json      hosting config + headers
```

Push to `main` -> GitHub Actions builds and deploys (hosting + rules).

Admin access: Google sign-in, allowed emails are kept in the `admins` collection.
