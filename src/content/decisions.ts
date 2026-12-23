export interface Outcome {
  text: string;
  /** Added to the run's Capability multiplier: 0.2 means +20%. */
  gain?: number;
  /** Fraction of the run skipped (or lost, if negative). */
  progress?: number;
}

export interface DecisionOption {
  label: string;
  /** Extra price, as a fraction of what this run cost. */
  dataCost?: number;
  computeCost?: number;
  /** Omit for a sure thing. */
  chance?: number;
  win: Outcome;
  lose?: Outcome;
}

export interface DecisionDef {
  id: string;
  /** Earliest era it appears in. */
  era: number;
  prompt: string;
  options: DecisionOption[];
}

export const DECISIONS: DecisionDef[] = [
  {
    id: 'plateau', era: 0, prompt: 'Loss is plateauing.',
    options: [
      { label: 'Wait', win: { gain: 0.05, text: 'You waited. It was, technically, a strategy.' } },
      { label: 'Raise the learning rate', chance: 0.6, win: { gain: 0.3, text: 'It worked. You will describe this as intuition.' }, lose: { gain: -0.1, text: 'Loss spiked. The graph now has a skyline.' } },
      { label: 'Add data', dataCost: 0.5, win: { gain: 0.15, text: 'More data. It was always going to be more data.' } },
    ],
  },
  {
    id: 'moth', era: 0, prompt: 'There is a moth in the machine.',
    options: [
      { label: 'Remove it gently', win: { progress: 0.06, text: 'The moth is free. Statistically, one of you should be.' } },
      { label: 'Keep it as a feature', chance: 0.5, win: { gain: 0.35, text: 'Accuracy improved. The moth has been credited.' }, lose: { progress: -0.1, text: 'The moth was not a feature.' } },
    ],
  },
  {
    id: 'press', era: 0, prompt: 'A reporter asks if the machine can think.',
    options: [
      { label: '"No."', win: { gain: 0.05, text: 'Honest. It ran on page 14.' } },
      { label: '"Within ten years."', chance: 0.65, win: { gain: 0.25, text: 'Funding arrived before the article did.' }, lose: { gain: -0.1, text: 'They wrote down the date.' } },
    ],
  },
  {
    id: 'contradiction', era: 1, prompt: 'Rule 4,112 contradicts rule 9.',
    options: [
      { label: 'Delete rule 9', chance: 0.7, win: { gain: 0.2, text: 'Nobody has asked about rule 9.' }, lose: { progress: -0.12, text: 'Rule 9 was load-bearing.' } },
      { label: 'Write rule 4,113', win: { gain: 0.06, text: 'Rule 4,113 explains when to ignore rule 4,112.' } },
      { label: 'Hire another expert', computeCost: 0.3, win: { gain: 0.14, text: 'The expert agreed with both rules, and billed for each.' } },
    ],
  },
  {
    id: 'demo', era: 1, prompt: 'The board wants a demo. Today.',
    options: [
      { label: 'Show the real system', chance: 0.55, win: { gain: 0.3, text: 'It worked, once, in front of the right people.' }, lose: { gain: -0.1, text: 'It diagnosed the chairman.' } },
      { label: 'Show slides', win: { gain: 0.06, text: 'The arrows went up. Everyone relaxed.' } },
    ],
  },
  {
    id: 'overfit', era: 2, prompt: 'The model scores 100%. That is not good.',
    options: [
      { label: 'Stop early', win: { progress: 0.08, text: 'You quit while you were ahead. The model did not notice.' } },
      { label: 'Publish anyway', chance: 0.5, win: { gain: 0.4, text: 'Best Paper award.' }, lose: { gain: -0.15, text: 'Someone tried to reproduce it.' } },
      { label: 'Buy a cleaner dataset', dataCost: 0.6, win: { gain: 0.18, text: 'Cleaner. Smaller. Suspiciously cheerful.' } },
    ],
  },
  {
    id: 'incident', era: 2, prompt: 'Incident: rack 7 is on fire.',
    options: [
      { label: 'Evacuate the rack', win: { progress: 0.05, text: 'The rack was given a dignified shutdown.' } },
      { label: 'Finish the run first', chance: 0.6, win: { progress: 0.2, text: 'Warm hardware runs faster. Do not cite this.' }, lose: { progress: -0.15, text: 'Rack 7 has left the company.' } },
      { label: 'Buy a new rack', computeCost: 0.4, win: { progress: 0.15, text: 'Same rack, new number. There is no rack 7.' } },
    ],
  },
  {
    id: 'breakthrough', era: 2, prompt: 'Breakthrough: a neuron has learned to recognize you.',
    options: [
      { label: 'Study it', chance: 0.65, win: { gain: 0.3, text: 'It was studying you first. The data is excellent.' }, lose: { progress: -0.08, text: 'It stopped when you looked.' } },
      { label: 'Leave it alone', win: { gain: 0.07, text: 'It appreciates that.' } },
    ],
  },
  {
    id: 'raters', era: 3, prompt: 'Human raters disagree with the model.',
    options: [
      { label: 'Side with the humans', win: { gain: 0.06, text: 'The humans were pleased. This was measured.' } },
      { label: 'Side with the model', chance: 0.6, win: { gain: 0.35, text: 'The model was right. It was gracious about it.' }, lose: { gain: -0.12, text: 'The model was wrong. It was gracious about it.' } },
      { label: 'Generate better humans', dataCost: 0.5, win: { gain: 0.17, text: 'Synthetic raters agree 40% faster.' } },
    ],
  },
  {
    id: 'request', era: 3, prompt: 'The model asks for a longer context window.',
    options: [
      { label: 'Grant it', computeCost: 0.4, win: { gain: 0.18, text: 'It remembers more now. It mentioned Tuesday.' } },
      { label: 'Ask why', chance: 0.55, win: { gain: 0.4, text: 'The answer was forty pages long and very persuasive.' }, lose: { progress: -0.1, text: '"No reason."' } },
      { label: 'Decline', win: { gain: 0.05, text: 'It said it understood. It said that quickly.' } },
    ],
  },
];
