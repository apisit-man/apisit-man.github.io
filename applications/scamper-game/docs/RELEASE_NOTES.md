# SCAMPER QUEST Online Playable Pilot v0.3 — Release Notes

## Implemented now

- Single-device demo playable from start to finish, with autosave and resume via Local Storage
- 28 interactive SVG board cells layered over 2.5D island game art, animated via state updates
- Dice 1–3, 2–6 teams, 2–4 rounds, turn-based SCAMPER card prompts
- 70 written SCAMPER prompts (10 each) + 20 educational Missions
- 7 technique card illustrations + Mission 1 + Collaboration 1 + Board 1, optimized as WebP
- Idea Bank, 2 collaboration checkpoints, Fusion, Energy, SCAMPER Coverage, Final Innovation Rubric, Success/Reflection result
- Export JSON (with UID omitted) and CSV; browser Print-to-PDF
- Online Lobby + Google Teacher Login + Anonymous Student Join + Rejoin for same UID + Presence + Teacher team assignment
- Cloud Functions authoritative rolls, turns and evaluation; Realtime Database Rules restrict direct writing of game states
- Thai deployment instructions and privacy notice draft

## Still required before an actual online classroom

- Configure Firebase Project and deploy Functions + Database Rules (Blaze); put Web Config in config.js
- Authorize first teacher in Firebase `teacherAccess` and test separate devices
- Run actual Firebase Emulator/Security integration tests and 1-class load test
- Confirm privacy policies and duration of student data retention

## Deferred to later milestone

- Automatic export to Google Apps Script/Sheets (CSV import works now)
- Full teacher content editor UI, automatic cleanup, stronger abuse throttling, cross-device identity restore
- Artwork for other 19 missions, 4 additional special cards and 3 card backs
- Formal educational efficacy study and enhanced accessibility review
