const NAMES = ['Helpful', 'More Helpful', 'Helpful (Final)', 'Helpful (Final 2)', 'Proactive', 'Indispensable'];

export const assistantName = (generation: number): string =>
  NAMES[generation - 1] ?? `Indispensable ${generation - NAMES.length + 1}`;
