# 🧩 AI Puzzle by Mayouch — Hand Gesture Controlled Puzzle Game

> Real-time AI puzzle game controlled by hand gestures | Built by **May Jomni** — Engineering Student at ENSTAB 🇹🇳

---

## 📌 Project Origin & My Contributions

This project started from a base puzzle script cloned from [@ihebaln](https://github.com/ihebaln) / [@y3shiri](https://github.com/y3shiri).

### 🔵 What the original project had:
- Basic image puzzle with drag & drop
- Simple 3x3 grid
- Basic display

### 🟢 What I added and built:

| Feature | Description |
|---------|-------------|
| 🌸 Full Rebranding | Personalized UI with custom colors and identity |
| ✋ Hand Gesture Control | Pinch fingers to select and swap tiles via webcam |
| ⏱️ Live Timer | Tracks how long you take to solve the puzzle |
| 🔢 Move Counter | Counts every tile swap |
| 🎉 Victory Modal | Custom celebration screen with stats on completion |
| 🖼️ Image Upload | Upload any image (jpg, png, webp) as puzzle |
| 🔍 Reference Preview | Shows the original image while playing |
| 🟢 AI Status Indicator | Shows when MediaPipe hand tracking is ready |
| 🔀 Shuffle Button | Reshuffle tiles at any time |
| 🖱️ Click + Pinch | Play with mouse clicks OR hand gestures |

---

## 🚀 What This Project Does

AI Puzzle by Mayouch is an interactive image puzzle game where you can:
- Upload **any image** and it becomes a 3x3 sliding puzzle
- Solve it by **clicking tiles** OR using **hand pinch gestures** via webcam
- Track your **time and moves** in real-time
- See a **victory screen** with your final score when solved

---

## 🛠️ Technologies Used

- **TypeScript + React** — UI and game logic
- **Vite** — Fast development build tool
- **MediaPipe Tasks Vision** — AI hand landmark detection
- **Tailwind CSS** — Styling and layout
- **WebRTC** — Webcam access

---

## 📦 Installation

```bash
git clone https://github.com/MayJomni/AI-Puzzle-Mayouch.git
cd AI-Puzzle-Mayouch
npm install
npm run dev
```

Then open in your browser:
```
http://localhost:3000
```

---

## ▶️ How to Play

### With Mouse / Click:
1. Upload any image
2. Click a tile to select it (highlighted in green)
3. Click another tile to swap them
4. Solve the puzzle!

### With Hand Gestures (AI Mode):
1. Allow webcam access
2. Wait for **🟢 Hand AI active**
3. **Pinch** your thumb and index finger over a tile to select it
4. **Pinch** again on another tile to swap

---

## 🎮 Controls

| Input | Action |
|-------|--------|
| Click tile | Select / swap tile |
| Pinch gesture | Select / swap tile via webcam |
| Shuffle button | Reshuffle all tiles |
| New image | Upload a different image |

---

## 🧠 How It Works

```
Image Upload
↓
Split into 3x3 grid tiles
↓
Shuffle tiles randomly
↓
┌──────────────────────────────────┐
│  Mouse Click  │  Hand Gesture   │
│  Selection    │  Pinch via AI   │
└──────────────────────────────────┘
↓
Tile Swap + Move Counter + Timer
↓
Check if Solved → Victory Screen
```

---

## 📊 Game Stats Tracked

| Stat | Description |
|------|-------------|
| ⏱️ Time | Total time to solve in MM:SS |
| 🔢 Moves | Number of tile swaps made |

---

## 🖼️ Supported Image Formats

- JPG / JPEG
- PNG
- WebP

---

## 👩‍💻 About Me

**May Jomni** — Final Year Engineering Student at **ENSTAB**
(École Nationale des Sciences et Technologies Avancées de Borj Cédria, Université de Carthage)

- 🎓 Specialization: Digitalisation & Data Analysis (DAD)
- 🤖 Interests: AI, Computer Vision, Green Tech, Entrepreneurship
- 🏆 3rd Place — PEEC National Competition @ ENSTAB
- 📜 INNORPI Registered Invention (SonoVolt Tech)
- 🔗 GitHub: [github.com/MayJomni](https://github.com/MayJomni)

---

## 🚀 Push to GitHub

```bash
git init
git add .
git commit -m "AI Puzzle by Mayouch - Hand gesture puzzle game"
git branch -M main
git remote add origin https://github.com/MayJomni/AI-Puzzle-Mayouch.git
git push -u origin main --force
```

---

⭐ If you find this fun, give it a star!

*Made with 🌸 by May Jomni · ENSTAB 🇹🇳*
