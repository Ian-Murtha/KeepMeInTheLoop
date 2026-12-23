export type AutomationId = 'clicker' | 'autocomplete' | 'email' | 'delegation' | 'meetings';

export interface AutomationDef {
  id: AutomationId;
  name: string;
  effect: string;
  flavor: string;
  era: number;
  cost: number;
  /** Acts on its own, so the player can pause it. */
  pausable?: boolean;
}

export const AUTOMATION: AutomationDef[] = [
  { id: 'clicker', name: 'Auto-Clicker', era: 0, cost: 400, effect: 'Calculates by hand 5 times per second', flavor: 'You were only slowing it down.' },
  { id: 'email', name: 'Email Assistant', era: 1, cost: 3e3, pausable: true, effect: 'Starts training as soon as it is affordable', flavor: 'It sounds more like you than you do.' },
  { id: 'autocomplete', name: 'Autocomplete', era: 1, cost: 1.5e4, effect: 'Training takes 15% less time', flavor: 'It finishes your sentences. You would have ended some of them differently.' },
  { id: 'delegation', name: 'Decision Delegation', era: 2, cost: 2.5e5, pausable: true, effect: 'Buys hardware and data sources costing up to 10% of your compute', flavor: 'You still approve everything. The button is now pre-pressed.' },
  { id: 'meetings', name: 'Meeting Attendance', era: 3, cost: 3e7, effect: '×1.5 compute and data', flavor: 'It attends as you. Attendance is up. So is morale.' },
];
