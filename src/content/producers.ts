export type Resource = 'compute' | 'data';

export interface ProducerDef {
  id: string;
  name: string;
  flavor: string;
  makes: Resource;
  era: number;
  /** Compute cost of the first one. */
  cost: number;
  /** Output per second of one, before multipliers. */
  rate: number;
}

export const PRODUCERS: ProducerDef[] = [
  { id: 'student', name: 'Grad Student', makes: 'compute', era: 0, cost: 10, rate: 0.4, flavor: 'Runs on coffee and the promise of authorship.' },
  { id: 'tubes', name: 'Vacuum Tube Rack', makes: 'compute', era: 0, cost: 130, rate: 3.2, flavor: 'Doubles as heating.' },
  { id: 'rules', name: 'Rule Writer', makes: 'compute', era: 1, cost: 1.3e3, rate: 22, flavor: 'IF problem THEN write another rule.' },
  { id: 'mainframe', name: 'Mainframe', makes: 'compute', era: 1, cost: 1.5e4, rate: 180, flavor: 'Nobody remembers what it does. Nobody turns it off.' },
  { id: 'gpu', name: 'Gaming GPU', makes: 'compute', era: 2, cost: 1.6e5, rate: 1.4e3, flavor: 'Somewhere, a teenager is still waiting for this.' },
  { id: 'datacenter', name: 'Data Center', makes: 'compute', era: 2, cost: 1.6e6, rate: 1.1e4, flavor: 'Brings jobs to the region. Eleven of them.' },
  { id: 'cluster', name: 'Transformer Cluster', makes: 'compute', era: 3, cost: 1.5e7, rate: 8e4, flavor: 'Attention is all it needs. And a river.' },
  { id: 'reactor', name: 'Lightly Used Reactor', makes: 'compute', era: 3, cost: 1.5e8, rate: 6e5, flavor: 'One previous owner. Do not ask about the previous owner.' },

  { id: 'clerk', name: 'Punch Card Clerk', makes: 'data', era: 0, cost: 25, rate: 0.5, flavor: 'Please do not fold, spindle or promote.' },
  { id: 'expert', name: 'Interviewed Expert', makes: 'data', era: 1, cost: 2e3, rate: 8, flavor: 'Thirty years of experience, captured before the layoff.' },
  { id: 'scraper', name: 'Web Scraper', makes: 'data', era: 2, cost: 2e5, rate: 180, flavor: 'Technically, everyone agreed to this.' },
  { id: 'internet', name: 'Copy of the Internet', makes: 'data', era: 3, cost: 1.6e7, rate: 4e3, flavor: 'Mostly arguments. It learned a lot about arguments.' },
];
