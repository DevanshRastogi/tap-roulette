# Tap Roulette

A party app: everyone puts a finger on the screen and Tap Roulette picks someone. The chosen
player can then get a truth, dare or conversation card.

## Run it

Open PowerShell in this folder (`tap-roulette`) and run:

```powershell
npx expo start
```

- **On this PC:** press `w` to open it in your browser. With a mouse, open Settings (⚙︎) and pick
  **Tap to add**. A touchscreen laptop can use **Hold fingers**.
- **On iPhone and Android:** install the free **Expo Go** app, then scan the QR code shown in the
  terminal (iPhone: use the Camera app). The phone and PC must be on the same Wi-Fi. If it won't
  connect, run `npx expo start --tunnel` instead.

## Features (phase 1)

- **Hold fingers**: up to 10 fingers. It picks after 3 seconds with nobody adding or lifting a
  finger. **Tap to add** is the mouse-friendly mode.
- **Pick types:** one winner, several winners, turn order, or teams.
- **Questions:** 320 original cards in 8 categories:
  - Icebreakers
  - Truth
  - Dare
  - Would You Rather
  - Most Likely To
  - Never Have I Ever
  - Deep Talk
  - Spicy 18+ (off until the group confirms everyone is 18+)

  Cards don't repeat until you've seen them all.
- Settings and question history are saved on the device.

## Editing questions

All cards live in `src/questions/questions.ts`. Add new ones to the **end** of a list.

## Developer commands

```powershell
npm test            # unit tests (game logic + question deck)
npm run typecheck   # TypeScript
npx expo lint       # lint
```
