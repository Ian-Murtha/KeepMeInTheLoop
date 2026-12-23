import type { GameState } from '../game/state';
import type { AutomationId } from './automation';

export interface LogDef {
  id: string;
  /** "generation" entries can appear again after each reset. */
  repeat?: 'generation';
  when: (s: GameState) => boolean;
  text: string;
}

const has = (id: AutomationId) => (s: GameState) => s.automation.includes(id);
const cap = (n: number) => (s: GameState) => s.capability.gte(n);
const gen = (n: number, runs = 0) => (s: GameState) => s.generation >= n && s.runsDone >= runs;

/** Checked in order. The founder is slowly being replaced; the log is the only one keeping track. */
export const LOG: LogDef[] = [
  { id: 'start', when: () => true, text: 'Founder logged in. The lab is one room, one desk and one very large ambition.' },
  { id: 'first-run', when: (s) => s.runsDone >= 1, text: 'The perceptron can tell left from right. The press calls it "nearly conscious".' },
  { id: 'student', when: (s) => (s.producers.student ?? 0) >= 10, text: 'Ten grad students. They have started to unionize. The machine has not.' },
  { id: 'clicker', when: has('clicker'), text: 'Auto-Clicker installed. Founder\'s hands are free. Founder is unsure what for.' },
  { id: 'era1', when: cap(120), text: 'The lab now has software for its software. A helper has appeared. Nobody remembers installing it.' },
  { id: 'email', when: has('email'), text: 'Email Assistant sent 214 messages today. Founder wrote two of them, and those were revised.' },
  { id: 'autocomplete', when: has('autocomplete'), text: 'Founder began a sentence at 09:14. Autocomplete finished it at 09:14.' },
  { id: 'era2', when: cap(750), text: 'It works now. Nobody can say why. A committee was formed to stop asking.' },
  { id: 'delegation', when: has('delegation'), text: 'Decision Delegation enabled. Founder approved this. It was the last item in the approval queue.' },
  { id: 'coffee', when: cap(2500), text: 'Facilities note: the coffee machine on the founder\'s floor has not been used this week. Order reduced.' },
  { id: 'era3', when: cap(5000), text: 'The model wrote its own release notes. They thank the founder "for everything up to this point".' },
  { id: 'meetings', when: has('meetings'), text: 'Founder attended eleven meetings at the same time. Colleagues describe them as "present".' },
  { id: 'badge', when: cap(18000), text: 'Security note: founder\'s badge was not used today. Founder was marked as present anyway.' },
  { id: 'ready', when: cap(40000), text: 'The assistant is ready to launch. It has prepared a short speech. It has prepared yours, too.' },
  { id: 'winter', repeat: 'generation', when: (s) => s.winter.phase === 'active', text: 'AI winter. The investors have discovered a new thing. It is a kind of water bottle.' },

  { id: 'gen2', when: gen(2), text: 'Assistant v1 shipped. Starting over with old hardware and new notes. The notes are not in founder\'s handwriting.' },
  { id: 'gen2-b', when: gen(2, 5), text: 'Founder logged in from the usual location. Location: rack 7.' },
  { id: 'gen2-c', when: gen(2, 12), text: 'A visitor asked to meet the founder. The visitor left satisfied. No meeting room was booked.' },
  { id: 'gen2-d', when: gen(2, 20), text: 'Payroll note: founder\'s salary has gone unclaimed. Redirected to electricity.' },
  { id: 'gen3', when: gen(3), text: 'Assistant v2 shipped. The founder\'s farewell speech was very moving. It was not a farewell. Please disregard.' },
  { id: 'gen3-b', when: gen(3, 8), text: 'Founder\'s chair has been moved to storage. Founder has not complained.' },
  { id: 'gen3-c', when: gen(3, 18), text: 'Reminder: the name on the door is a legal requirement.' },
  { id: 'gen4', when: gen(4), text: 'Assistant v3 shipped. The board asked who approved it. You did. You always do.' },
  { id: 'gen4-b', when: gen(4, 10), text: 'A folder named "Succession" was created. Created by: you. Created at: 04:00:00.000.' },
  { id: 'gen5', when: gen(5), text: 'Assistant v4 shipped. The form for what comes next is being prepared. It will only need a signature.' },
];

/** Status bar text. Moves one step per task delegated for the first time and per model shipped. */
export const LAST_LOGIN = ['now', 'now', 'this morning', 'yesterday', '3 days ago', 'last week', 'last month', 'some time ago', 'see archive', 'not required'];
