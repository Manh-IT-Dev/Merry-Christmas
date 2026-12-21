import { useMemo, useState } from 'react';
import { Download, RefreshCw, RotateCcw } from 'lucide-react';
import { formatScore, formatVietnameseDate } from '../data/festiveData';
import type { RunResult } from '../types';
import { exportCardAsPng } from '../utils/cardExporter';

interface GreetingCardViewProps {
  result: RunResult;
  onRerollWish: () => void;
  onPlayAgain: () => void;
  onBackHome: () => void;
}

export function GreetingCardView({
  result,
  onRerollWish,
  onPlayAgain,
  onBackHome,
}: GreetingCardViewProps) {
  const [downloading, setDownloading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        left: `${(i * 4.3 + Math.random() * 2) % 98}%`,
        delay: `${(i % 6) * 0.14}s`,
        duration: `${2.8 + (i % 5) * 0.45}s`,
        color:
          i % 3 === 0 ? '#FCE7B2' : i % 3 === 1 ? '#F4A9B8' : '#A7E8E8',
        size: i % 2 === 0 ? 'h-2.5 w-2.5' : 'h-3 w-1.5',
      })),
    []
  );

  const handleDownload = async () => {
    setDownloading(true);
    const ok = await exportCardAsPng(result);
    setDownloading(false);
    setToast(
      ok
        ? 'Đã tải ảnh thiệp về thiết bị của bạn.'
        : 'Không thể tự động tải ảnh. Bạn có thể chụp màn hình nhé.'
    );
    window.setTimeout(() => setToast(null), 2600);
  };

  return (
    <div className="mx-auto max-w-xl animate-gentle-reveal py-4">
      {/* Subtle pastel confetti shimmer */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      >
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className={`animate-confetti absolute top-0 rounded-[2px] ${piece.size}`}
            style={{
              left: piece.left,
              backgroundColor: piece.color,
              animationDelay: piece.delay,
              animationDuration: piece.duration,
            }}
          />
        ))}
      </div>

      {/* Pure Greeting Card — No Voucher */}
      <article className="relative overflow-hidden rounded-3xl border border-[#FCE7B2]/45 bg-[#FFF8F0] px-6 py-9 text-center text-[#1B2340] shadow-[0_28px_70px_rgba(0,0,0,0.45)] sm:px-11 sm:py-11">
        {/* Soft pastel corner glow inside card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-44 w-72 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(244,169,184,0.28)_0%,rgba(252,231,178,0.16)_50%,transparent_72%)]"
        />

        <div className="relative">
          <p className="text-xs font-semibold tracking-wider text-[#9A7A42]">
            Giáng sinh an lành · {formatVietnameseDate(result.finishedAt)}
          </p>

          {/* Playful tier title based on score */}
          <h2
            className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl [text-wrap:balance]"
            style={{ color: result.tier.accentColor }}
          >
            {result.tier.title}
          </h2>

          {/* Clean unboxed score summary */}
          <p className="mt-3 text-sm font-medium text-[#5A627A] tabular-nums">
            {formatScore(result.score)} điểm · {result.giftsCollected} quà nhặt · Kỷ lục {formatScore(result.bestScore)}
          </p>

          <div
            aria-hidden="true"
            className="mx-auto my-6 flex max-w-[180px] items-center gap-3"
          >
            <span className="h-px flex-1 bg-[#E6CFCB]" />
            <span className="h-2 w-2 rotate-45 bg-[#F4A9B8]" />
            <span className="h-px flex-1 bg-[#E6CFCB]" />
          </div>

          <p className="font-display text-2xl font-semibold italic text-[#1B2340]">
            Thân gửi {result.recipientName},
          </p>

          <p className="mx-auto mt-4 max-w-[46ch] text-[15px] leading-[1.8] text-[#353E59] sm:text-base">
            {result.wishText}
          </p>

          <p className="mt-7 text-xs font-medium text-[#7C859E]">
            {result.reason === 'crash'
              ? 'Tuần lộc vừa trượt nhẹ vào chướng ngại vật'
              : 'Bạn đã dừng chuyến đi để mở thiệp sớm'}
            {' · '}
            {result.tier.rangeLabel}
          </p>
        </div>
      </article>

      {/* Minimal Action Row */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#F4A9B8] px-6 py-2.5 text-sm font-semibold text-[#11172A] shadow-lg hover:bg-[#FBD3DC] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
        >
          <Download className="h-4 w-4" />
          {downloading ? 'Đang lưu ảnh...' : 'Tải ảnh thiệp'}
        </button>

        <button
          type="button"
          onClick={onPlayAgain}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#FCE7B2]/45 bg-[#1B2340]/85 px-6 py-2.5 text-sm font-semibold text-[#FCE7B2] hover:bg-[#273258] transition-colors whitespace-nowrap cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          Chơi lại
        </button>

        <button
          type="button"
          onClick={onRerollWish}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[#FFF8F0]/25 px-4 py-2.5 text-sm font-medium text-[#FFF8F0] hover:bg-[#FFF8F0]/10 transition-colors whitespace-nowrap cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Đổi lời chúc
        </button>
      </div>

      <div className="mt-4 text-center">
        <button
          type="button"
          onClick={onBackHome}
          className="text-xs font-medium text-[#FCE7B2]/85 hover:text-[#FCE7B2] hover:underline cursor-pointer"
        >
          Đổi tên người chơi
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-lg border border-[#FCE7B2]/35 bg-[#1B2340] px-5 py-2.5 text-sm font-medium text-[#FFF8F0] shadow-xl animate-gentle-reveal"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
