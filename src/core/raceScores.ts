// Use the first valid simulation tick. A timeout trails every finish and ties other timeouts.
export function raceScores(maker: number, finishes: readonly (number | null)[]): number[] {
  const times = finishes.map((tick) => tick ?? Infinity);
  return times.map((time, seat) => {
    let points = 0;
    for (const other of times) {
      if (time < other) points++;
      if (seat === maker && time > other) points--;
    }
    return points;
  });
}
