# Telegram Clone — React Native / Expo coursework project

A UI-accurate recreation of **Telegram for Android** built with **Expo SDK 58**, **React Native** and **Expo Router**.
Everything runs locally: there is no backend, no network request and no real account. All people, chats,
groups, channels, photos and messages are fictional sample data.

![Telegram Clone banner](assets/splash-icon.png)

## Quick start

```bash
npm install
npx expo start
```

Then:

- scan the QR code with **Expo Go** (Android/iOS), or
- press `a` for an Android emulator, or
- press `w` to open the web build.

**Demo sign-in**

1. The phone number is pre-filled — keep it or type any 6+ digits.
2. Tap **Continue**.
3. Enter the demo code **`12345`**.
4. You land on the chat list.

<p align="right" dir="rtl">رمز الدخول التجريبي: <b>12345</b> — لا يوجد سيرفر ولا رسائل حقيقية، كل البيانات محلية وتخيلية.</p>

## What is implemented

All **20 required screens** are connected and navigable:

| # | Screen | Route | What to try |
|---|--------|-------|-------------|
| 1 | Welcome | `/` | Branded start screen, "Start Messaging" |
| 2 | Phone Number | `/phone` | Country picker, pre-filled number, validation |
| 3 | Verification Code | `/verify` | 5-digit code entry; demo code `12345` |
| 4 | Chat List | `/chats` | Pinned chat, unread badges, muted chat, hamburger drawer, blue FAB |
| 5 | Global Search | `/search` | Live search across chat titles and message text |
| 6 | Contacts | `/contacts` | A–Z sections, live filter, open a chat |
| 7 | New Message | `/new-message` | Contact picker + entry points for group/channel creation |
| 8 | Private Chat | `/chat/[chatId]` | Timestamps, read ticks, sending, emoji and device attachments |
| 9 | Contact Profile | `/profile/[contactId]` | Avatar, username, phone, notifications, shared media |
| 10 | Shared Media | `/media/[chatId]` | Media / Files / Links tabs, photo grid |
| 11 | Media Viewer | `/viewer/[chatId]` | Full-screen viewer, arrows and swipe gestures, captions |
| 12 | Group Chat | `/group/[groupId]` | Sender names, coloured names, group avatars, sending |
| 13 | Group Information | `/group-info/[groupId]` | Description, member list, admin badge, mute, leave |
| 14 | New Group — Members | `/new-group/members` | Searchable multi-select with a selected-members strip |
| 15 | New Group — Details | `/new-group/details` | Name + photo + selected members, creates the group |
| 16 | Channel Feed | `/channel/[channelId]` | Broadcast posts, photo post, view counts, emoji reactions |
| 17 | Channel Information | `/channel-info/[channelId]` | Subscriber count, about, mute, invite link, leave |
| 18 | New Channel | `/new-channel` | Name, description, photo, public/private switch |
| 19 | Settings | `/settings` | Profile, night mode, appearance, sign out confirmation |
| 20 | Chat Appearance | `/appearance` | Live light/dark theme, 5 accent colours, 4 text sizes |

### Required demo interactions

- **Pinned chat** — Maya Haddad stays above the list and shows a pin icon.
- **Unread badge** — several chats show numeric badges; muted "Weekend Trip" uses a grey badge.
- **Muted chat** — "Weekend Trip 🏔️" shows the crossed-bell icon.
- **Live search** — type in Global Search; results update on every keystroke.
- **Send messages** — open any private or group chat, type and tap the blue send button.
  Outgoing messages get a single tick and turn into a double blue tick after ~1 second.
- **Device photos** — open My Profile, Group Info or Channel Info and tap the camera badge to choose
  an image from the device. New groups and channels also include a **Device** photo option.
- **Theme / accent / text size** — Chat Appearance updates the whole app instantly.
  The preview bubbles and header colours change with the chosen accent.
- **Create a group** — New Message → New Group → pick members → Next → name/photo → Create.
  The selected members and name carry across screens, and the new group opens with you as admin.
- **Create a channel** — New Message → New Channel → fill name/about → Create.
  A welcome post is generated and the new channel opens.
- **Shared media** — open a profile or group info → Shared Media → tap a photo for the viewer.
- **Sign out** — Settings → Sign Out → confirm; you return to the welcome screen.

## Visual reference

The UI follows **Telegram for Android**:

- white/light app bar with a centred title and hamburger drawer;
- `#3390EC` Telegram blue as the default accent;
- outgoing bubbles tinted from the accent, incoming bubbles white (dark mode: `#1C1C1C` background, `#212121` incoming);
- dotted chat wallpaper, pinned/unread states, round avatars, blue compose FAB;
- 5 accent presets and a 4-step text-size scale.

## Tech stack

- **Expo SDK 58** + **React Native 0.88** + **React 19**
- **TypeScript** (strict)
- **Expo Router** (file-based routes in `src/app`)
- `react-native-svg`, `expo-linear-gradient`, `@expo/vector-icons`
- One React context store (`src/store/AppStore.tsx`) with `useReducer`

## Project structure

```text
assets/                 generated sample photos, icon, splash
docs/
  AI-PROMPT.md          real prompt + output + revision notes
  VIDEO-SCRIPT.md       narration script for the walkthrough
scripts/
  generate-assets.js    dependency-free PNG generator used for the sample images
src/
  app/                  all 20 Expo Router screens
  components/           reusable UI (header, avatar, bubbles, composer, drawer, ...)
  data/seed.ts          fictional contacts, chats, groups, channels, media
  store/AppStore.tsx    auth, chat, group/channel and appearance state
  theme/palette.ts      light/dark tokens, accents, colour helpers
  types.ts              shared data model
  utils/chat.ts         formatting and chat resolution helpers
```

## Tests and checks

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # expo lint
npx expo export --platform web   # production web build, outputs dist/
```

All three pass. The app was also smoke-tested end-to-end in the web build:
sign-in (including a wrong code and editing the number), chat list states, contacts search,
private and group sending with read ticks, media viewer, global search grouping, drawer + Night Mode,
group creation with member selection, new-group info (admin badge + mute toggle), channel creation
with a custom description shown in Channel Info → About, appearance reset, and sign-out confirmation.

## Known limitations

- No backend, authentication or networking — the "verification code" is fixed at `12345`.
- Calls, push notifications and real server uploads/downloads are out of scope;
  those buttons show explanatory alerts.
- Selected device files are kept in the current app session. A reload clears local in-memory changes.
- Data and appearance changes live in memory for the current session and reset on reload.
- The sample photos and logo are generated locally for this coursework; no Telegram assets are redistributed.

## AI assistance

The project was built with an AI coding agent. The original prompt, representative output, and the
review/revision cycle are documented in [`docs/AI-PROMPT.md`](docs/AI-PROMPT.md).

## Course submission checklist

- [x] All 20 routes are implemented and connected through Expo Router.
- [x] Sign-in uses the fixed demo code `12345`.
- [x] Chat list includes pinned, unread and muted conversations.
- [x] Global search filters local chats, people, groups, channels and messages.
- [x] Private and group chats support local sending, emoji and device attachments.
- [x] Shared media includes Media, Files and Links; thumbnails open the full-size viewer.
- [x] Group and channel creation carry the entered name, description and photo into their screens.
- [x] Device photos can be selected for the current profile, groups and channels.
- [x] Settings expose live light/dark, accent and text-size controls.
- [x] `README.md`, `docs/AI-PROMPT.md` and `docs/VIDEO-SCRIPT.md` are included.
- [ ] Record and upload the narrated walkthrough to YouTube.
- [ ] Publish the GitHub repository and verify both submission links are accessible.

## Video walkthrough

A scene-by-scene narration script (with timings) is in [`docs/VIDEO-SCRIPT.md`](docs/VIDEO-SCRIPT.md).
Record it with Expo Go on a phone (or the web build) and narrate the listed screens.

## License

MIT — see [LICENSE](LICENSE).
# telegram-clone
