// Use the first valid simulation tick. A timeout trails every finish and ties other timeouts.
export function raceScores(maker: number, finishes: readonly (number | null)[]): number[] {
  const times = finishes.map((tick) => tick ?? Infinity);
  return times.map((time, seat) => {
    // A maker must prove the course is playable, even when nobody else finishes.
    if (time === Infinity) return seat === maker ? 1 - times.length : 0;
    const beaten = times.filter((other) => time < other).length;
    return beaten + Number(seat === maker);
  });
}
