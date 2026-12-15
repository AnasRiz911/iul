# Security policy

## Reporting a vulnerability

Please do **not** open a public issue for security problems. Email **anasrizz@proton.me** with the details and steps to reproduce. Messages are answered on business days (Mon–Fri, 10:00–18:00 IST), usually within a few days.

## Scope

- The Android app and browser extension in this repository.
- The build and release workflow.

Problems with the university's portal itself (iulonline.in) belong to the university and are out of scope here.

## What to expect

We confirm receipt, work on a fix, publish a new release (apps update themselves) and credit you if you wish.

## Release integrity

Releases are built only by GitHub Actions from the `main` branch. The app is signed with a key kept in GitHub encrypted secrets, and `SHA256SUMS.txt` and `version.json` list each file's fingerprint.
