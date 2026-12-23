/** Every tunable number that is not tied to a specific content entry. */
export const BALANCE = {
  costGrowth: 1.15,
  /** Owning this many of a producer doubles its output, repeatedly. */
  milestone: 25,
  clickBase: 1,
  /** A click is also worth this many seconds of hardware output. */
  clickShare: 0.01,
  logSize: 60,
  automation: {
    clicksPerSecond: 5,
    /** Delegation only buys things costing up to this share of banked compute. */
    spendShare: 0.1,
    maxBuysPerTick: 10,
    autocompleteTime: 0.85,
    meetingsOutput: 1.5,
  },
  training: {
    computeBase: 60,
    computeGrowth: 1.85,
    dataBase: 20,
    dataGrowth: 1.63,
    gainBase: 10,
    gainGrowth: 1.3,
    durationBase: 20,
    durationPerRun: 6,
    durationMax: 180,
  },
  style: {
    handsOffOutput: 1.25,
    momentumOutput: 1.75,
    momentumTime: 60,
    /** Seconds before another mid-generation switch. */
    switchCooldown: 300,
  },
  winter: {
    /** Seconds of notice. Paused while the player is away. */
    warning: 300,
    output: 0.25,
    insightBonus: 1.5,
  },
  insights: {
    /** Earned for shipping exactly at the assistant threshold. */
    base: 6,
    /** Output bonus per lifetime Insight. */
    outputEach: 0.04,
    notesOutput: 2,
    syntheticData: 2,
    transferTime: 0.75,
    scalingGain: 1.4,
    gutChance: 0.1,
    espressoTime: 2,
    founderOutput: 2.5,
    quietOutput: 1.75,
  },
  offline: {
    /** Seconds of absence that count. */
    cap: 8 * 3600,
    capExtended: 16 * 3600,
    rate: 0.5,
    rateImproved: 0.8,
    maxSteps: 20000,
  },
  decisions: {
    /** Runs shorter than these raise 1 or 2 decisions; anything longer raises 3. */
    shortRun: 40,
    longRun: 80,
    /** Seconds before an ignored decision goes away. */
    timeout: 25,
  },
};
