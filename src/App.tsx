// ── IMPORTS ────────────────────────────────────────────────────────────────────
import { useEffect, useRef, useState, useCallback } from 'react';
// React hooks for state and lifecycle
import { FilesetResolver, HandLandmarker, DrawingUtils } from '@mediapipe/tasks-vision';
// MediaPipe AI for hand tracking

// ── TYPES ──────────────────────────────────────────────────────────────────────
interface Tile {
  id: number;
  currentIndex: number;
  correctIndex: number;
}

// ── CONSTANTS ──────────────────────────────────────────────────────────────────
const GRID = 3; // 3x3 puzzle
const TOTAL = GRID * GRID;

// ── HELPERS ────────────────────────────────────────────────────────────────────
function shuffle(tiles: Tile[]): Tile[] {
  const arr = [...tiles];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.map((t, i) => ({ ...t, currentIndex: i }));
}

function isSolved(tiles: Tile[]): boolean {
  return tiles.every(t => t.currentIndex === t.correctIndex);
}

// ── COMPONENT ──────────────────────────────────────────────────────────────────
export default function App() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const landmarkerRef = useRef<HandLandmarker | null>(null);
  const animFrameRef = useRef<number>(0);

  const [tiles, setTiles] = useState<Tile[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [moves, setMoves] = useState(0);
  const [image, setImage] = useState<string | null>(null);
  const [aiReady, setAiReady] = useState(false);
  const [pinchIndex, setPinchIndex] = useState<number | null>(null);
  const [mode, setMode] = useState<'upload' | 'game'>('upload');
  const [time, setTime] = useState(0);
  const [timerActive, setTimerActive] = useState(false);

  // ── TIMER ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!timerActive) return;
    const interval = setInterval(() => setTime(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [timerActive]);

  function formatTime(s: number) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  // ── INIT TILES ──────────────────────────────────────────────────────────────
  function initTiles() {
    const base: Tile[] = Array.from({ length: TOTAL }, (_, i) => ({
      id: i,
      currentIndex: i,
      correctIndex: i,
    }));
    const shuffled = shuffle(base);
    setTiles(shuffled);
    setSelected(null);
    setSolved(false);
    setMoves(0);
    setTime(0);
    setTimerActive(true);
  }

  // ── IMAGE UPLOAD ─────────────────────────────────────────────────────────────
  function handleImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setImage(url);
    setMode('game');
    setTimeout(initTiles, 100);
  }

  // ── TILE SWAP ────────────────────────────────────────────────────────────────
  const swapTiles = useCallback((indexA: number, indexB: number) => {
    setTiles(prev => {
      const next = prev.map(t => {
        if (t.currentIndex === indexA) return { ...t, currentIndex: indexB };
        if (t.currentIndex === indexB) return { ...t, currentIndex: indexA };
        return t;
      });
      if (isSolved(next)) {
        setSolved(true);
        setTimerActive(false);
      }
      return next;
    });
    setMoves(m => m + 1);
  }, []);

  // ── TILE CLICK ───────────────────────────────────────────────────────────────
  function handleTileClick(index: number) {
    if (solved) return;
    if (selected === null) {
      setSelected(index);
    } else {
      if (selected !== index) swapTiles(selected, index);
      setSelected(null);
    }
  }

  // ── MEDIAPIPE SETUP ──────────────────────────────────────────────────────────
  useEffect(() => {
    async function loadAI() {
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );
      const hl = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 1,
      });
      landmarkerRef.current = hl;
      setAiReady(true);
    }
    loadAI();
  }, []);

  // ── WEBCAM ───────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!aiReady) return;
    navigator.mediaDevices.getUserMedia({ video: true }).then(stream => {
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    });
  }, [aiReady]);

  // ── HAND TRACKING LOOP ───────────────────────────────────────────────────────
  useEffect(() => {
    if (!aiReady || mode !== 'game') return;

    let lastTime = 0;
    let pinchCooldown = 0;

    function detect(now: number) {
      animFrameRef.current = requestAnimationFrame(detect);
      if (!videoRef.current || !canvasRef.current || !landmarkerRef.current) return;
      if (now - lastTime < 100) return;
      lastTime = now;

      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx || video.readyState < 2) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const result = landmarkerRef.current.detectForVideo(video, now);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (result.landmarks.length > 0) {
        const lm = result.landmarks[0];
        const du = new DrawingUtils(ctx);
        du.drawConnectors(lm, HandLandmarker.HAND_CONNECTIONS, {
          color: '#ccff00',
          lineWidth: 2,
        });
        du.drawLandmarks(lm, { color: '#ff0099', lineWidth: 1, radius: 3 });

        const thumb = lm[4];
        const index = lm[8];
        const dist = Math.hypot(thumb.x - index.x, thumb.y - index.y);
        const isPinching = dist < 0.06;

        if (isPinching && pinchCooldown <= 0) {
          const ix = index.x * canvas.width;
          const iy = index.y * canvas.height;

          const tileSize = canvas.width / GRID;
          const col = Math.floor((canvas.width - ix) / tileSize);
          const row = Math.floor((iy / canvas.height) * GRID);
          const tileIndex = row * GRID + col;

          if (tileIndex >= 0 && tileIndex < TOTAL) {
            setPinchIndex(tileIndex);
            setSelected(prev => {
              if (prev === null) return tileIndex;
              if (prev !== tileIndex) swapTiles(prev, tileIndex);
              return null;
            });
            pinchCooldown = 8;
          }
        } else {
          setPinchIndex(null);
        }

        if (pinchCooldown > 0) pinchCooldown--;
      } else {
        setPinchIndex(null);
      }
    }

    animFrameRef.current = requestAnimationFrame(detect);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [aiReady, mode, swapTiles]);

  // ── RENDER ───────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col items-center justify-center p-4 font-mono">

      {/* ── HEADER ── */}
      <div className="mb-6 text-center">
        <h1 className="text-2xl sm:text-3xl font-black tracking-[0.15em] uppercase text-white">
          AI PUZZLE
        </h1>
        <span className="text-[10px] sm:text-xs font-bold tracking-[0.18em] uppercase text-[#ff69b4]">
          by Mayouch 🌸
        </span>
        <p className="text-zinc-500 text-[10px] mt-1 tracking-widest uppercase">
          Hand gesture controlled · MediaPipe AI
        </p>
      </div>

      {/* ── UPLOAD MODE ── */}
      {mode === 'upload' && (
        <label className="cursor-pointer border-2 border-dashed border-zinc-700 hover:border-[#ccff00] transition-colors rounded-xl p-10 flex flex-col items-center gap-3">
          <span className="text-4xl">🖼️</span>
          <span className="text-zinc-400 text-sm tracking-widest uppercase">Upload an image</span>
          <span className="text-zinc-600 text-[10px]">jpg · png · webp</span>
          <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
        </label>
      )}

      {/* ── GAME MODE ── */}
      {mode === 'game' && image && (
        <div className="flex flex-col lg:flex-row gap-6 items-start w-full max-w-4xl">

          {/* ── PUZZLE GRID ── */}
          <div className="flex flex-col gap-3 items-center">
            {/* Stats bar */}
            <div className="flex gap-6 text-xs tracking-widest uppercase text-zinc-400">
              <span>Moves: <span className="text-white font-bold">{moves}</span></span>
              <span>Time: <span className="text-[#ccff00] font-bold">{formatTime(time)}</span></span>
            </div>

            {/* Grid */}
            <div
              className="grid gap-1 relative"
              style={{ gridTemplateColumns: `repeat(${GRID}, 1fr)` }}
            >
              {Array.from({ length: TOTAL }, (_, gridIndex) => {
                const tile = tiles.find(t => t.currentIndex === gridIndex);
                if (!tile) return null;
                const col = tile.correctIndex % GRID;
                const row = Math.floor(tile.correctIndex / GRID);
                const isSelected = selected === gridIndex;
                const isPinched = pinchIndex === gridIndex;

                return (
                  <div
                    key={tile.id}
                    onClick={() => handleTileClick(gridIndex)}
                    className={`w-24 h-24 sm:w-28 sm:h-28 overflow-hidden cursor-pointer rounded-md transition-all duration-150
                      ${isSelected ? 'ring-4 ring-[#ccff00] scale-105 z-10' : ''}
                      ${isPinched ? 'ring-4 ring-[#ff0099] scale-105 z-10' : ''}
                      ${!isSelected && !isPinched ? 'ring-1 ring-zinc-700 hover:ring-zinc-400' : ''}
                    `}
                  >
                    <div
                      className="w-full h-full"
                      style={{
                        backgroundImage: `url(${image})`,
                        backgroundSize: `${GRID * 100}%`,
                        backgroundPosition: `${(col / (GRID - 1)) * 100}% ${(row / (GRID - 1)) * 100}%`,
                      }}
                    />
                  </div>
                );
              })}
            </div>

            {/* Buttons */}
            <div className="flex gap-3 mt-1">
              <button
                onClick={initTiles}
                className="text-[10px] tracking-widest uppercase px-4 py-2 border border-zinc-700 hover:border-[#ccff00] hover:text-[#ccff00] transition-colors rounded"
              >
                Shuffle
              </button>
              <button
                onClick={() => { setMode('upload'); setImage(null); setTimerActive(false); }}
                className="text-[10px] tracking-widest uppercase px-4 py-2 border border-zinc-700 hover:border-zinc-400 transition-colors rounded"
              >
                New image
              </button>
            </div>
          </div>

          {/* ── WEBCAM PANEL ── */}
          <div className="flex flex-col gap-2 items-center">
            <p className="text-[10px] tracking-widest uppercase text-zinc-500">
              {aiReady ? '🟢 Hand AI active' : '⏳ Loading AI...'}
            </p>
            <div className="relative rounded-xl overflow-hidden border border-zinc-800" style={{ width: 260, height: 195 }}>
              <video
                ref={videoRef}
                className="absolute inset-0 w-full h-full object-cover scale-x-[-1]"
                playsInline
                muted
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full scale-x-[-1]"
              />
            </div>
            <p className="text-zinc-600 text-[9px] tracking-widest uppercase text-center max-w-[260px]">
              Pinch fingers to select & swap tiles
            </p>

            {/* Preview */}
            <div className="mt-2">
              <p className="text-[9px] tracking-widest uppercase text-zinc-600 mb-1 text-center">Reference</p>
              <img src={image} className="w-24 h-24 object-cover rounded-md opacity-60 border border-zinc-800" />
            </div>
          </div>
        </div>
      )}

      {/* ── SOLVED MODAL ── */}
      {solved && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-8 flex flex-col items-center gap-4 max-w-xs w-full mx-4">
            <div className="text-5xl">🎉</div>
            <h2 className="text-3xl font-bold tracking-wide text-white mb-1">BRAVO MAYOUCH!</h2>
            <p className="text-zinc-400 text-[11px] uppercase tracking-[0.2em] mb-5">AI Puzzle by Mayouch</p>
            <div className="flex gap-6 text-sm text-zinc-300">
              <span>Moves: <span className="text-[#ccff00] font-bold">{moves}</span></span>
              <span>Time: <span className="text-[#ccff00] font-bold">{formatTime(time)}</span></span>
            </div>
            <button
              onClick={initTiles}
              className="mt-4 px-6 py-2 bg-[#ccff00] text-black font-bold text-xs tracking-widest uppercase rounded-lg hover:bg-[#b8e600] transition-colors"
            >
              Play Again
            </button>
            <button
              onClick={() => { setMode('upload'); setImage(null); setSolved(false); }}
              className="px-6 py-2 border border-zinc-700 text-zinc-400 text-xs tracking-widest uppercase rounded-lg hover:border-zinc-400 transition-colors"
            >
              New Image
            </button>
          </div>
        </div>
      )}

      {/* ── FOOTER ── */}
      <p className="mt-8 text-zinc-700 text-[9px] tracking-widest uppercase">
        Built with ❤️ by May Jomni · ENSTAB 🇹🇳
      </p>
    </div>
  );
}
