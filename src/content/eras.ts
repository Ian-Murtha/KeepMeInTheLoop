export interface EraDef {
  name: string;
  /** Capability needed to enter. */
  at: number;
  greeting: string;
  /** Left side of the status bar. */
  status: string;
}

export const ERAS: EraDef[] = [
  { name: 'Perceptron', at: 0, greeting: 'Welcome back, Founder', status: 'Ready.' },
  { name: 'Expert Systems', at: 120, greeting: 'Welcome back, Founder', status: 'Ready. 1 suggestion available.' },
  { name: 'Deep Learning', at: 750, greeting: 'Good to see you, Founder', status: 'All systems normal. No action needed.' },
  { name: 'Transformers', at: 5000, greeting: 'Welcome back', status: 'Everything is handled.' },
];

/** Capability at which the lab can launch an AI assistant. */
export const ASSISTANT_AT = 40000;
