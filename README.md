# Tap Roulette

A party app: everyone puts a finger on the screen and Tap Roulette picks someone. The chosen
player can then get a truth, dare or conversation card.

## Download (Android)

1. On your Android phone, download the latest APK:
   **[tap-roulette-v1.0.0.apk](https://github.com/DevanshRastogi/tap-roulette/releases/latest/download/tap-roulette-v1.0.0.apk)**
   (or open the [Releases page](https://github.com/DevanshRastogi/tap-roulette/releases/latest)).
2. Open the file. Android will ask you to allow installs from your browser or file manager the
   first time; allow it, then tap **Install**.
3. Open Tap Roulette from your home screen. It works fully offline.

## Privacy and security

- The app works completely offline. It has no accounts, no ads, no analytics and makes no network
  requests. Settings and your custom wheels are stored only on your phone.
- No API keys, passwords or signing keys are in this repository. The Android signing key is held
  by Expo's build service (EAS), not in git. `.gitignore` blocks `.env` files, keystores and
  other credential files.
- Found a problem? Please open an issue.

## Run it from source

Open PowerShell in this folder (`tap-roulette`) and run:

```powershell
npx expo start
```

- **On this PC:** press `w` to open it in your browser. With a mouse, open the **Settings** tab and pick
  **Tap to add**. A touchscreen laptop can use **Hold fingers**.
- **On iPhone and Android:** install the free **Expo Go** app, then scan the QR code shown in the
  terminal (iPhone: use the Camera app). The phone and PC must be on the same Wi-Fi. If it won't
  connect, run `npx expo start --tunnel` instead.

## What's inside

The bottom bar switches between four tabs:

- **Chooser:** everyone holds a finger on the screen and it picks one person (or several, a
  turn order, or teams). The winner can get a question card. There are 320 original cards in 8
  categories, and the Spicy 18+ category only unlocks once the group confirms everyone is 18+.
- **Wheel:** 14 ready-made wheels (Party, Decisions, Food, and Spicy 18+ once unlocked). You can
  also build your own wheel, or copy a built-in one and edit it. Your wheels are saved on the
  device.
- **Games:**
  - Spin the Arrow: put the phone in the middle of the group.
  - Random Number: choose a range and how many, with or without repeats.
  - Coin Flip: keeps a running score.
  - Dice: 1–6 dice. Shake your phone to roll.
- **Settings:** chooser options, question categories, vibration, and the 18+ unlock.

## Look and feel

"Game night" neo-brutalism: warm paper background, ink outlines, hard offset shadows and flat
saturated colours (no gradients, no violet). Headings use Lexend Mega and body text uses
Public Sans. Everything comes from a few shared files:

- `src/theme/colors.ts`: colours, the player palette, radius and stroke.
- `src/theme/type.ts`: fonts and text styles.
- `src/ui/`: `Raised` (the outlined block that sinks into its shadow when pressed), `Button`,
  `Chip`, `controls` (toggle, segmented, stepper), `ScreenTitle` and the tab bar style.

The design skills used for the revamp are in `.claude/skills/`: ui-ux-pro-max, taste-skill and
stageshow.

## Editing questions

All cards live in `src/questions/questions.ts`. Add new ones to the **end** of a list.
Built-in wheels live in `src/games/wheel/presets.ts`.

## Build the Android app

Builds run in the cloud with Expo EAS (free account needed):

```powershell
npx eas-cli login
npx eas-cli build --platform android --profile preview
```

`preview` makes an installable `.apk`; `production` makes an `.aab` for Google Play.

## Developer commands

```powershell
npm test            # unit tests (game logic + question deck)
npm run typecheck   # TypeScript
npx expo lint       # lint
```
