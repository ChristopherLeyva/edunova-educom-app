# Educom · EduNova Parents App

Android/iOS app for parents and guardians of **EduNova**, a school-management platform.
Parents receive school notices, chat with the school, follow attendance and submit
absence justifications.

> Portfolio copy of a team project developed at Valle Grande (2026).
> Deployment-specific configuration was removed; the API URL is a placeholder.
> Spanish documentation: [`docs/README.es.md`](docs/README.es.md).

## My role

Main developer of the app and of its backend, the
[Notifications microservice](https://github.com/ChristopherLeyva/edunova-notifications-service), as one of eight members of the EduNova team.

## Tech stack

React Native · TypeScript · Expo SDK 58 · Expo Router · Expo SecureStore · Jest / node:test

## Features

- Access request with national ID and phone number, approved by the school; local PIN and session renewal.
- Inbox, unread counter, history, read receipts and offline read sync.
- Conversations with school and student context.
- Attendance summary and absence justifications with photo, camera or PDF.
- Profile, active sessions and device management.

## Security

- Tokens and PIN stored in **SecureStore**, never in plain storage.
- Registration is an access request approved by the school; no local password accounts.
- Logout clears credentials and cached data for the session scope.
- Evidence URLs are validated (HTTPS only, no embedded credentials or `javascript:` URLs).
- Production builds use HTTPS only; the build configuration is checked by tests.

## Run locally

Requirements: Node.js 24, JDK 17 or 21, Android SDK (Xcode on macOS for iOS).

```bash
npm ci
cp .env.example .env.local    # set EXPO_PUBLIC_API_BASE_URL to your API gateway
npm test
npm run android
```
