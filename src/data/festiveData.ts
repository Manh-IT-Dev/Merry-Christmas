import type { ScoreTier } from '../types';

export const SCORE_TIERS: ScoreTier[] = [
  {
    id: 'chicken',
    minScore: 0,
    maxScore: 499,
    rangeLabel: '0 – 499 điểm',
    title: 'Bạn quá gà rồi!',
    accentColor: '#E58399',
    wishes: [
      'Đùa chút cho vui thôi nha! Dù điều khiển tuần lộc còn hơi lóng ngóng nhưng chúc bạn một mùa Giáng sinh thật bình yên, ngủ thật ngon và sang năm lúc nào cũng ngập tràn tiếng cười.',
      'Mới khởi động đã đụng người tuyết rồi sao? Không sao đâu, năm cũ có vấp nhẹ cũng chẳng hề gì — chúc bạn Giáng sinh ấm áp, mọi chuyện năm mới đều hanh thông và dễ chịu hơn nha.',
    ],
  },
  {
    id: 'rookie',
    minScore: 500,
    maxScore: 999,
    rangeLabel: '500 – 999 điểm',
    title: 'Hơi non đó nha!',
    accentColor: '#E58399',
    wishes: [
      'Tay lái tuần lộc mới qua được vòng gửi xe thôi, nhưng trái tim ấm áp thì dư điểm tối đa rồi. Chúc bạn một đêm Noel lung linh, ăn ngon mặc ấm và luôn gặp được những người tử tế.',
      'Cũng tạm gọi là biết nhảy qua cây thông rồi đó! Chúc mùa đông này của bạn thật nhẹ nhàng, ví tiền đầy hơn, nỗi lo ít lại và thật nhiều niềm vui nhỏ gõ cửa mỗi ngày.',
    ],
  },
  {
    id: 'decent',
    minScore: 1000,
    maxScore: 1999,
    rangeLabel: '1.000 – 1.999 điểm',
    title: 'Khá đấy, tạm tha!',
    accentColor: '#D99B26',
    wishes: [
      'Điểm số đủ làm ông già Noel gật gù rồi đó! Chúc bạn một mùa Giáng sinh rực rỡ như ánh đèn pastel, sức khỏe dồi dào và sớm chạm tay vào những điều bạn đang mong chờ.',
      'Không đùa được đâu, bạn chạy cũng mượt phết đấy! Mong rằng trong năm sắp tới, mỗi chặng đường bạn đi qua đều thuận lợi, có nhiều người đồng hành dễ thương và ngập tràn may mắn.',
    ],
  },
  {
    id: 'pro',
    minScore: 2000,
    maxScore: 3499,
    rangeLabel: '2.000 – 3.499 điểm',
    title: 'Tay lái tuần lộc cứng phết!',
    accentColor: '#2E9390',
    wishes: [
      'Nể thật sự, né người tuyết mượt hơn cả ông già Noel chạy ca đêm! Chúc bạn một mùa lễ tràn đầy năng lượng tích cực, công việc thuận buồm xuôi gió và lúc nào cũng giữ được nét rạng rỡ này.',
      'Cỡ này chắc tuần lộc phải xin theo học hỏi bí kíp rồi. Chúc bạn Giáng sinh an lành, gia đình mạnh khỏe bình an và mọi dự định ấp ủ đều nở hoa rực rỡ trong năm mới.',
    ],
  },
  {
    id: 'superstar',
    minScore: 3500,
    maxScore: 4999,
    rangeLabel: '3.500 – 4.999 điểm',
    title: 'Siêu sao đêm tuyết!',
    accentColor: '#2E9390',
    wishes: [
      'Phản xạ đỉnh cao thế này thì phần quà xịn nhất đêm Noel xứng đáng thuộc về bạn. Chúc bạn có những ngày cuối năm trọn vẹn niềm vui, yêu thương đong đầy và luôn tỏa sáng theo cách riêng.',
      'Một pha biểu diễn mãn nhãn giữa trời tuyết rơi! Chúc bạn năm mới vạn sự như ý, tâm hồn luôn thư thái và gặp thật nhiều cơ hội tuyệt vời bất ngờ.',
    ],
  },
  {
    id: 'legend',
    minScore: 5000,
    maxScore: null,
    rangeLabel: '5.000+ điểm',
    title: 'Huyền thoại Giáng sinh!',
    accentColor: '#C48E1F',
    wishes: [
      'Ông già Noel xin chính thức trao lại dây cương cho bạn! Chúc huyền thoại một mùa Giáng sinh nhiệm màu nhất, hạnh phúc viên mãn và năm mới rực rỡ không giới hạn.',
      'Điểm số này chắc phải ghi vào sổ vàng Bắc Cực mất thôi! Chúc bạn luôn khỏe mạnh, bình an, được yêu thương thật nhiều và đạt được mọi ước mơ lớn nhất của mình.',
    ],
  },
];

export function getScoreTier(score: number): ScoreTier {
  const safeScore = Math.max(0, Math.floor(score));
  for (let i = SCORE_TIERS.length - 1; i >= 0; i--) {
    if (safeScore >= SCORE_TIERS[i].minScore) {
      return SCORE_TIERS[i];
    }
  }
  return SCORE_TIERS[0];
}

export function pickWishForTier(tier: ScoreTier, exclude?: string): string {
  const list = tier.wishes;
  if (list.length <= 1) return list[0];
  const filtered = exclude ? list.filter((w) => w !== exclude) : list;
  const source = filtered.length > 0 ? filtered : list;
  return source[Math.floor(Math.random() * source.length)];
}

const STORAGE_KEYS = {
  bestScore: 'dem-an-lanh:runner-best:v2',
  playerName: 'dem-an-lanh:player-name:v2',
} as const;

export function loadBestScore(): number {
  try {
    const val = Number(window.localStorage.getItem(STORAGE_KEYS.bestScore));
    return Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
  } catch {
    return 0;
  }
}

export function saveBestScore(score: number): number {
  const next = Math.max(loadBestScore(), Math.floor(score));
  try {
    window.localStorage.setItem(STORAGE_KEYS.bestScore, String(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}

export function loadPlayerName(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEYS.playerName) || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.playerName, name);
  } catch {
    // Ignore storage errors
  }
}

export function formatScore(score: number): string {
  return Math.floor(score).toLocaleString('vi-VN');
}

export function formatVietnameseDate(isoDate: string): string {
  try {
    return new Date(isoDate).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '25/12/2026';
  }
}
