import type { StyleId } from './styles';

export type InsightId =
  | 'notes' | 'transfer' | 'synthetic' | 'memory' | 'scaling'
  | 'gut' | 'espresso' | 'founder'
  | 'dnd' | 'ooo' | 'quiet';

export interface InsightDef {
  id: InsightId;
  name: string;
  effect: string;
  flavor: string;
  cost: number;
  requires?: InsightId;
  /** Only works while this style is active. */
  style?: StyleId;
}

export const INSIGHTS: InsightDef[] = [
  { id: 'notes', name: 'Better Notes', cost: 1, effect: '×2 compute and data', flavor: 'Someone wrote it down this time. The handwriting is nobody\'s.' },
  { id: 'transfer', name: 'Transfer Learning', cost: 3, requires: 'notes', effect: 'Training takes 25% less time', flavor: 'It already knew that. We did not teach it that.' },
  { id: 'synthetic', name: 'Synthetic Data', cost: 4, requires: 'notes', effect: '×2 data', flavor: 'Made from 100% recycled opinions.' },
  { id: 'memory', name: 'Institutional Memory', cost: 5, requires: 'transfer', effect: 'Keep automation when you ship', flavor: 'It remembers how you like things. You should ask it.' },
  { id: 'scaling', name: 'Scaling Laws', cost: 10, requires: 'memory', effect: '+40% Capability from training', flavor: 'The line goes up. That is the whole paper.' },

  { id: 'gut', name: 'Gut Instinct', style: 'handsOn', cost: 2, requires: 'notes', effect: 'Risky decisions succeed 10 points more often', flavor: 'Peer-reviewed by your stomach.' },
  { id: 'espresso', name: 'Second Espresso', style: 'handsOn', cost: 5, requires: 'gut', effect: 'Momentum lasts twice as long', flavor: 'Sleep is a hyperparameter.' },
  { id: 'founder', name: 'Founder Mode', style: 'handsOn', cost: 8, requires: 'espresso', effect: 'Momentum output rises from ×1.75 to ×2.5', flavor: 'Everyone is asked to leave the room, including you.' },

  { id: 'dnd', name: 'Do Not Disturb', style: 'handsOff', cost: 2, requires: 'notes', effect: 'Offline progress lasts 16 hours instead of 8', flavor: 'Nobody tried to reach you.' },
  { id: 'ooo', name: 'Out of Office', style: 'handsOff', cost: 5, requires: 'dnd', effect: 'Offline output rises from 50% to 80%', flavor: '"For urgent matters, contact me. I will answer."' },
  { id: 'quiet', name: 'Quiet Quitting', style: 'handsOff', cost: 8, requires: 'ooo', effect: 'Hands-Off output rises from ×1.25 to ×1.75', flavor: 'Productivity improved the moment you stopped.' },
];
