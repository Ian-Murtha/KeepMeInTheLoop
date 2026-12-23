/** Every tunable number that is not tied to a specific content entry. */
export const BALANCE = {
  costGrowth: 1.15,
  /** Owning this many of a producer doubles its output, repeatedly. */
  milestone: 25,
  clickBase: 1,
  training: {
    computeBase: 60,
    computeGrowth: 1.95,
    dataBase: 20,
    dataGrowth: 1.7,
    gainBase: 10,
    gainGrowth: 1.3,
    durationBase: 20,
    durationPerRun: 6,
    durationMax: 180,
  },
};
