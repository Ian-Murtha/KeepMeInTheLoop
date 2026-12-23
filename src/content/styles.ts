export type StyleId = 'handsOn' | 'handsOff';

export const STYLES: Record<StyleId, { name: string; blurb: string }> = {
  handsOn: { name: 'Hands-On', blurb: 'Decide things during training. Each decision gives you Momentum: more output for a while.' },
  handsOff: { name: 'Hands-Off', blurb: 'Steady extra output, no decisions. Things get done. Do not ask by whom.' },
};
