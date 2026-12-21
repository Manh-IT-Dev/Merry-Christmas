import { formatScore, formatVietnameseDate } from '../data/festiveData';
import type { RunResult } from '../types';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export async function exportCardAsPng(result: RunResult): Promise<boolean> {
  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }

    const width = 1200;
    const height = 1320;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return false;

    // Deep pastel twilight background
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#11172A');
    bgGrad.addColorStop(1, '#252B52');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle twinkling dots on frame
    for (let i = 0; i < 36; i++) {
      const sx = ((i * 197) % 1160) + 20;
      const sy = ((i * 313) % 1280) + 20;
      ctx.fillStyle =
        i % 3 === 0
          ? 'rgba(252, 231, 178, 0.45)'
          : i % 3 === 1
          ? 'rgba(244, 169, 184, 0.4)'
          : 'rgba(167, 232, 232, 0.4)';
      ctx.beginPath();
      ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft snow parchment card
    const pad = 74;
    drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 34);
    ctx.fillStyle = '#FFF8F0';
    ctx.fill();

    // Inner gold hairline border
    drawRoundedRect(
      ctx,
      pad + 26,
      pad + 26,
      width - (pad + 26) * 2,
      height - (pad + 26) * 2,
      24
    );
    ctx.strokeStyle = 'rgba(244, 169, 184, 0.55)';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Soft pastel glow near top
    const halo = ctx.createRadialGradient(width / 2, 240, 10, width / 2, 240, 290);
    halo.addColorStop(0, 'rgba(244, 169, 184, 0.25)');
    halo.addColorStop(0.55, 'rgba(252, 231, 178, 0.14)');
    halo.addColorStop(1, 'rgba(255, 248, 240, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(pad + 30, pad + 30, width - (pad + 30) * 2, 380);

    // Date kicker
    ctx.textAlign = 'center';
    ctx.fillStyle = '#9A7A42';
    ctx.font = '600 24px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      `GIÁNG SINH AN LÀNH · ${formatVietnameseDate(result.finishedAt)}`,
      width / 2,
      235
    );

    // Playful tier headline
    ctx.fillStyle = result.tier.accentColor;
    ctx.font = '700 66px "Playfair Display", Georgia, serif';
    const titleLines = wrapText(ctx, result.tier.title, 860);
    let y = 330;
    for (const line of titleLines.slice(0, 2)) {
      ctx.fillText(line, width / 2, y);
      y += 78;
    }

    // Score summary line
    ctx.fillStyle = '#5A627A';
    ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      `${formatScore(result.score)} điểm  ·  ${result.giftsCollected} quà nhặt  ·  Kỷ lục ${formatScore(result.bestScore)}`,
      width / 2,
      y + 20
    );

    // Divider diamond
    const divY = y + 86;
    ctx.strokeStyle = '#E6CFCB';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 170, divY);
    ctx.lineTo(width / 2 - 22, divY);
    ctx.moveTo(width / 2 + 22, divY);
    ctx.lineTo(width / 2 + 170, divY);
    ctx.stroke();
    ctx.fillStyle = '#F4A9B8';
    ctx.beginPath();
    ctx.moveTo(width / 2, divY - 10);
    ctx.lineTo(width / 2 + 10, divY);
    ctx.lineTo(width / 2, divY + 10);
    ctx.lineTo(width / 2 - 10, divY);
    ctx.closePath();
    ctx.fill();

    // Recipient
    ctx.fillStyle = '#1B2340';
    ctx.font = 'italic 600 48px "Playfair Display", Georgia, serif';
    ctx.fillText(`Thân gửi ${result.recipientName},`, width / 2, divY + 95);

    // Wish body
    ctx.fillStyle = '#353E59';
    ctx.font = '400 32px "Plus Jakarta Sans", system-ui, sans-serif';
    const wishLines = wrapText(ctx, result.wishText, 820);
    let wY = divY + 175;
    for (const line of wishLines.slice(0, 7)) {
      ctx.fillText(line, width / 2, wY);
      wY += 54;
    }

    // Small festive footer note
    ctx.fillStyle = '#7C859E';
    ctx.font = '500 22px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(
      `Đêm An Lành · Hạng ${result.tier.rangeLabel}`,
      width / 2,
      height - pad - 56
    );

    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    const safeName =
      result.recipientName
        .toLowerCase()
        .replace(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]+/gi, '-')
        .replace(/^-|-$/g, '') || 'ban-be';
    link.download = `thiep-giang-sinh-${safeName}-${Math.floor(result.score)}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } catch {
    return false;
  }
}
