import { fmtTime } from '../src/ui/format';
import { PROFILES, simulate } from './player';

const generations = 6;
for (const profile of PROFILES) {
  console.log(`\n${profile.name}`);
  console.table(
    simulate(profile, generations).map((r) => ({
      gen: r.generation,
      'era 2': fmtTime(r.eras[1]!),
      'era 3': fmtTime(r.eras[2]!),
      'era 4': fmtTime(r.eras[3]!),
      ready: fmtTime(r.readyAt),
      shipped: fmtTime(r.shippedAt),
      runs: r.runs,
      insights: r.insights,
      'longest lull': fmtTime(r.longestLull),
    })),
  );
}
