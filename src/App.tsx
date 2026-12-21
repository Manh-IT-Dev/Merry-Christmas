import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { AnimatedChristmasTree } from './components/AnimatedChristmasTree';
import { GreetingCardView } from './components/GreetingCardView';
import { SantaRunnerGame } from './components/SantaRunnerGame';
import { SnowCanvas } from './components/SnowCanvas';
import {
  formatScore,
  getScoreTier,
  loadBestScore,
  loadPlayerName,
  pickWishForTier,
  saveBestScore,
  savePlayerName,
} from './data/festiveData';
import type { EndReason, GameState, RunResult, RunnerStats } from './types';
import { festiveAudio } from './utils/sound';

export default function App() {
  const [recipientName, setRecipientName] = useState(() => loadPlayerName());
  const [nameError, setNameError] = useState<string | null>(null);
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [runKey, setRunKey] = useState(1);
  const [bestScore, setBestScore] = useState(() => loadBestScore());
  const [result, setResult] = useState<RunResult | null>(null);
  const [muted, setMuted] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Gently unlock & start the music-box Jingle Bells loop on first user interaction
  useEffect(() => {
    const startMusicOnFirstGesture = () => {
      if (!festiveAudio.isMuted()) {
        festiveAudio.unlockAndStartBgm();
      }
      window.removeEventListener('pointerdown', startMusicOnFirstGesture);
      window.removeEventListener('keydown', startMusicOnFirstGesture);
    };

    window.addEventListener('pointerdown', startMusicOnFirstGesture);
    window.addEventListener('keydown', startMusicOnFirstGesture);

    return () => {
      window.removeEventListener('pointerdown', startMusicOnFirstGesture);
      window.removeEventListener('keydown', startMusicOnFirstGesture);
      festiveAudio.stopBgm();
    };
  }, []);

  const toggleMusic = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    festiveAudio.setMuted(nextMuted);
    if (!nextMuted) {
      festiveAudio.unlockAndStartBgm();
    }
  };

  const startNewRun = useCallback(() => {
    const clean = recipientName.trim();
    if (!clean) {
      setNameError('Hãy nhập tên của bạn trước khi bắt đầu.');
      setGameState('TITLE_MENU');
      window.setTimeout(() => nameInputRef.current?.focus(), 60);
      return;
    }

    setNameError(null);
    setRecipientName(clean);
    savePlayerName(clean);
    festiveAudio.unlockAndStartBgm();
    festiveAudio.playClick();
    setResult(null);
    setRunKey((k) => k + 1);
    setGameState('PLAYING');
  }, [recipientName]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    startNewRun();
  };

  const handleFinishRun = useCallback(
    (stats: RunnerStats, reason: EndReason) => {
      const updatedBest = saveBestScore(stats.score);
      setBestScore(updatedBest);
      const tier = getScoreTier(stats.score);
      const wishText = pickWishForTier(tier);
      setResult({
        recipientName: recipientName.trim() || 'Bạn',
        score: stats.score,
        giftsCollected: stats.giftsCollected,
        bestScore: updatedBest,
        reason,
        tier,
        wishText,
        finishedAt: new Date().toISOString(),
      });
      setGameState('RESULT_CARD');
    },
    [recipientName]
  );

  const handleRerollWish = () => {
    if (!result) return;
    setResult({
      ...result,
      wishText: pickWishForTier(result.tier, result.wishText),
    });
  };

  const goHome = () => {
    festiveAudio.playClick();
    setGameState('TITLE_MENU');
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[linear-gradient(160deg,#11172A_0%,#192242_55%,#26274E_100%)] text-[#FFF8F0]">
      {/* Subtle ambient pastel top glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(244,169,184,0.16),rgba(167,232,232,0.06)_45%,transparent_75%)]"
      />

      {/* Always-visible snow */}
      <SnowCanvas />

      {/* Always-visible animated Christmas tree */}
      <AnimatedChristmasTree />

      {/* Minimalist 3-item Navbar */}
      <header className="relative z-30 border-b border-[#FCE7B2]/15 bg-[#11172A]/65 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-5 sm:px-8">
          <button
            type="button"
            onClick={goHome}
            className="font-display text-xl font-bold tracking-tight text-[#FFF8F0] whitespace-nowrap shrink-0 hover:text-[#FCE7B2] transition-colors cursor-pointer"
          >
            Đêm An Lành
          </button>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={muted ? 'Bật nhạc nền Giáng sinh' : 'Tắt nhạc nền Giáng sinh'}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[#FCE7B2]/25 bg-[#1B2340]/70 px-3.5 text-sm font-medium text-[#FFF8F0] hover:bg-[#273258] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? (
                <>
                  <VolumeX className="h-4 w-4 text-[#F4A9B8]" />
                  <span>Tắt</span>
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 text-[#FCE7B2]" />
                  <span>Nhạc</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={startNewRun}
              className="inline-flex h-10 items-center justify-center rounded-lg bg-[#F4A9B8] px-5 text-sm font-semibold text-[#11172A] hover:bg-[#FBD3DC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Chơi
            </button>
          </div>
        </div>

        {/* Festive pastel ribbon & twinkling fairy-light garland hanging under navbar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-full h-7 overflow-hidden"
        >
          <svg
            viewBox="0 0 1200 34"
            preserveAspectRatio="none"
            className="h-full w-full"
            fill="none"
          >
            {/* Delicate swooping ribbon cord */}
            <path
              d="M0 4 Q100 28 200 6 Q300 28 400 6 Q500 28 600 6 Q700 28 800 6 Q900 28 1000 6 Q1100 28 1200 4"
              stroke="#F4A9B8"
              strokeOpacity="0.65"
              strokeWidth="2.2"
            />
            <path
              d="M0 6 Q100 24 200 8 Q300 24 400 8 Q500 24 600 8 Q700 24 800 8 Q900 24 1000 8 Q1100 24 1200 6"
              stroke="#FCE7B2"
              strokeOpacity="0.45"
              strokeWidth="1.2"
              strokeDasharray="6 6"
            />

            {/* Tiny twinkling fairy bulbs along ribbon */}
            {[
              { x: 50, y: 15, c: '#FCE7B2', cls: 'animate-twinkle-a' },
              { x: 100, y: 20, c: '#F4A9B8', cls: 'animate-twinkle-b' },
              { x: 150, y: 15, c: '#A7E8E8', cls: 'animate-twinkle-c' },
              { x: 250, y: 15, c: '#FCE7B2', cls: 'animate-twinkle-b' },
              { x: 300, y: 20, c: '#A7E8E8', cls: 'animate-twinkle-a' },
              { x: 350, y: 15, c: '#F4A9B8', cls: 'animate-twinkle-c' },
              { x: 450, y: 15, c: '#F4A9B8', cls: 'animate-twinkle-a' },
              { x: 500, y: 20, c: '#FCE7B2', cls: 'animate-twinkle-b' },
              { x: 550, y: 15, c: '#A7E8E8', cls: 'animate-twinkle-c' },
              { x: 650, y: 15, c: '#A7E8E8', cls: 'animate-twinkle-b' },
              { x: 700, y: 20, c: '#F4A9B8', cls: 'animate-twinkle-a' },
              { x: 750, y: 15, c: '#FCE7B2', cls: 'animate-twinkle-c' },
              { x: 850, y: 15, c: '#FCE7B2', cls: 'animate-twinkle-a' },
              { x: 900, y: 20, c: '#A7E8E8', cls: 'animate-twinkle-b' },
              { x: 950, y: 15, c: '#F4A9B8', cls: 'animate-twinkle-c' },
              { x: 1050, y: 15, c: '#F4A9B8', cls: 'animate-twinkle-b' },
              { x: 1100, y: 20, c: '#FCE7B2', cls: 'animate-twinkle-a' },
              { x: 1150, y: 15, c: '#A7E8E8', cls: 'animate-twinkle-c' },
            ].map((b, i) => (
              <g key={i} className={b.cls}>
                <circle cx={b.x} cy={b.y} r="7" fill={b.c} fillOpacity="0.35" />
                <circle cx={b.x} cy={b.y} r="3.2" fill={b.c} />
              </g>
            ))}

            {/* Small pastel ribbon bows at garland peaks */}
            {[200, 400, 600, 800, 1000].map((px) => (
              <g key={px} transform={`translate(${px}, 6)`}>
                <ellipse cx="-5" cy="1" rx="5" ry="2.8" fill="#F4A9B8" transform="rotate(-18 -5 1)" />
                <ellipse cx="5" cy="1" rx="5" ry="2.8" fill="#F4A9B8" transform="rotate(18 5 1)" />
                <circle cx="0" cy="1" r="2.2" fill="#FCE7B2" />
              </g>
            ))}
          </svg>
        </div>
      </header>

      {/* Main Centered Stage */}
      <main className="relative z-10 flex flex-1 items-center justify-center px-5 pb-20 pt-8 sm:px-8 sm:pb-14">
        {gameState === 'TITLE_MENU' && (
          <section className="w-full max-w-lg text-center animate-gentle-reveal">
            <p className="text-xs font-medium tracking-widest text-[#FCE7B2]">
              Giáng sinh an lành · 2026
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.35rem,5.2vw,3.6rem)] font-bold leading-[1.12] text-[#FFF8F0] [text-wrap:balance]">
              Cưỡi tuần lộc, mở lời chúc bất ngờ
            </h1>

            <form
              onSubmit={handleSubmit}
              className="mx-auto mt-8 max-w-md rounded-2xl border border-[#FCE7B2]/25 bg-[#1B2340]/72 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.4)] backdrop-blur-md"
            >
              <label
                htmlFor="player-name"
                className="sr-only"
              >
                Tên của bạn
              </label>
              <input
                ref={nameInputRef}
                id="player-name"
                type="text"
                value={recipientName}
                onChange={(e) => {
                  setRecipientName(e.target.value);
                  if (nameError) setNameError(null);
                }}
                placeholder="Nhập tên của bạn..."
                maxLength={40}
                className="h-12 w-full rounded-xl border border-[#FCE7B2]/30 bg-[#FFF8F0] px-4 text-center text-[15px] text-[#1B2340] placeholder:text-[#7C859E] focus:border-[#F4A9B8] focus:outline-none focus:ring-2 focus:ring-[#F4A9B8]/40"
              />
              {nameError && (
                <p className="mt-2 text-xs font-medium text-[#FBD3DC]">
                  {nameError}
                </p>
              )}

              <button
                type="submit"
                className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-[#F4A9B8] px-6 text-[15px] font-semibold text-[#11172A] shadow-lg hover:bg-[#FBD3DC] transition-colors cursor-pointer"
              >
                Bắt đầu chơi
              </button>

              {bestScore > 0 && (
                <p className="mt-4 text-xs text-[#FCE7B2]/85 tabular-nums">
                  Kỷ lục hiện tại: {formatScore(bestScore)} điểm
                </p>
              )}
            </form>
          </section>
        )}

        {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
          <section className="w-full max-w-4xl">
            <SantaRunnerGame
              recipientName={recipientName || 'Bạn'}
              gameState={gameState}
              bestScore={bestScore}
              runKey={runKey}
              onPauseToggle={() =>
                setGameState((s) => (s === 'PAUSED' ? 'PLAYING' : 'PAUSED'))
              }
              onFinishRun={handleFinishRun}
            />
          </section>
        )}

        {gameState === 'RESULT_CARD' && result && (
          <section className="w-full">
            <GreetingCardView
              result={result}
              onRerollWish={handleRerollWish}
              onPlayAgain={startNewRun}
              onBackHome={goHome}
            />
          </section>
        )}
      </main>
    </div>
  );
}
