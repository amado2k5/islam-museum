// How the Balance of Wisdom swings under water. Nothing here draws anything; this is the motion, in plain numbers.
//
// A balance is a pendulum: tipped, it comes back, overshoots and swings. Under water three things change, each a
// standard result:
//
//   - To move, the beam and its pans must move the water about them too. That water counts as more mass (the
//     "added mass": for a sphere, half the water it displaces; for a flat pan moving face on, a good deal more), so
//     the swing is slower: its period grows by the square root of one plus the added mass's share (`period`).
//   - The water resists a moving pan in proportion to the square of its speed (form drag), so a wide swing dies
//     quickly and a small one lingers (`Swing.step`); a little resistance in proportion to the speed itself
//     (viscous drag) ends the last of it.
//   - The water the diver moves in swimming past presses on the nearer pans: that is what sets it swinging
//     (`push`). The sea's slow surge keeps it from ever being quite still.
//
// The pans hang freely and stay plumb as the beam tips, each lagging a little behind as a hanging thing does.

/** seconds: the balance's own period in air, for a small swing */
export const IN_AIR = 2.6;
/** the water moved with the beam and pans, as a share of their own inertia */
export const ADDED = 0.85;
/** radians: how far the beam can tip before the fork stops it */
export const STOP = 0.16;

/** The period of a small swing, seconds: in air, or in water where the added mass slows it. */
export const period = (inWater: boolean): number => IN_AIR * (inWater ? Math.sqrt(1 + ADDED) : 1);

/**
 * The turning push on the beam from a diver moving past, in radians a second squared. `side` is where the diver is
 * along the beam from its pivot, metres (positive toward the eastern arm); `far` how far off; `speed` how fast the
 * diver moves; `reach` how far off the diver's water is felt at all. Water pushed ahead of the diver presses the
 * nearer arm's pans, so the nearer arm dips.
 */
export function push(side: number, far: number, speed: number, reach: number): number {
  if (far >= reach || speed <= 0) return 0;
  const near = (1 - far / reach) ** 2;
  const arm = Math.max(-1, Math.min(1, side / 1.0));
  // (dynamic pressure grows as the square of the speed; a diver swims at about half a metre a second)
  return -arm * near * Math.min(1.5, speed * speed) * 0.9;
}

/** The balance's swing: the beam's angle, and how far each kind of pan lags from plumb. */
export class Swing {
  /** radians: the beam's tip, positive with its eastern arm up */
  theta = 0;
  /** radians a second */
  omega = 0;
  /** radians: how far the pans hang from plumb */
  lag = 0;
  private lagRate = 0;

  /** Move on by `dt` seconds under a turning push (radians a second squared) at the sea's time `time`. */
  step(dt: number, torque: number, time: number): void {
    dt = Math.min(dt, 0.05);
    if (dt <= 0) return;
    const w = (2 * Math.PI) / period(true);
    // (the surge: a slow, slight press to and fro)
    const surge = 0.006 * Math.sin((2 * Math.PI * time) / 7.1);
    for (let i = 0; i < 2; i++) {
      const h = dt / 2;
      const acc = -w * w * this.theta - 0.12 * this.omega - 9 * Math.abs(this.omega) * this.omega + (torque + surge) / (1 + ADDED);
      this.omega += acc * h;
      this.theta += this.omega * h;
      if (Math.abs(this.theta) > STOP) {
        // (the fork stops the beam, and most of the swing is lost in the knock)
        this.theta = Math.sign(this.theta) * STOP;
        this.omega *= -0.25;
      }
      // the pans: short pendulums hung from the moving beam, well damped by the water
      const wp = (2 * Math.PI) / 1.7;
      const pan = -wp * wp * this.lag - 2.2 * this.lagRate - 0.6 * acc;
      this.lagRate += pan * h;
      this.lag += this.lagRate * h;
    }
  }
}
