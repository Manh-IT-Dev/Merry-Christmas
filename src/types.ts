export type GameState = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'RESULT_CARD';

export type EndReason = 'crash' | 'stopped';

export interface ScoreTier {
  id: string;
  minScore: number;
  maxScore: number | null;
  rangeLabel: string;
  title: string;
  accentColor: string;
  wishes: string[];
}

export interface RunResult {
  recipientName: string;
  score: number;
  giftsCollected: number;
  bestScore: number;
  reason: EndReason;
  tier: ScoreTier;
  wishText: string;
  finishedAt: string;
}

export interface RunnerStats {
  score: number;
  bestScore: number;
  giftsCollected: number;
  speedLevel: number;
}
