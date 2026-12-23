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
  { id: 'tubes', name: 'Vacuum Tube Rack', makes: 'compute', era: 0, cost: 130, rate: 3, flavor: 'Doubles as heating.' },
  { id: 'rules', name: 'Rule Writer', makes: 'compute', era: 1, cost: 1.8e3, rate: 22, flavor: 'IF problem THEN write another rule.' },
  { id: 'mainframe', name: 'Mainframe', makes: 'compute', era: 1, cost: 2.4e4, rate: 170, flavor: 'Nobody remembers what it does. Nobody turns it off.' },
  { id: 'gpu', name: 'Gaming GPU', makes: 'compute', era: 2, cost: 3.2e5, rate: 1.4e3, flavor: 'Somewhere, a teenager is still waiting for this.' },
  { id: 'datacenter', name: 'Data Center', makes: 'compute', era: 2, cost: 4.5e6, rate: 1.2e4, flavor: 'Brings jobs to the region. Eleven of them.' },
  { id: 'cluster', name: 'Transformer Cluster', makes: 'compute', era: 3, cost: 6.5e7, rate: 1.1e5, flavor: 'Attention is all it needs. And a river.' },
  { id: 'reactor', name: 'Lightly Used Reactor', makes: 'compute', era: 3, cost: 9e8, rate: 9.5e5, flavor: 'One previous owner. Do not ask about the previous owner.' },

  { id: 'clerk', name: 'Punch Card Clerk', makes: 'data', era: 0, cost: 25, rate: 0.5, flavor: 'Please do not fold, spindle or promote.' },
  { id: 'expert', name: 'Interviewed Expert', makes: 'data', era: 1, cost: 3e3, rate: 8, flavor: 'Thirty years of experience, captured before the layoff.' },
  { id: 'scraper', name: 'Web Scraper', makes: 'data', era: 2, cost: 4e5, rate: 130, flavor: 'Technically, everyone agreed to this.' },
  { id: 'internet', name: 'Copy of the Internet', makes: 'data', era: 3, cost: 7e7, rate: 2.4e3, flavor: 'Mostly arguments. It learned a lot about arguments.' },
];
