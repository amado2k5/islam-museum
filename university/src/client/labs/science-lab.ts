// Three problems from the history of the exact sciences, each as a working instrument:
// al-Khwarizmi's completion of the square, al-Biruni's measurement of the Earth from one mountain,
// and the direction of the qibla by spherical trigonometry.
import { h, esc, field, num, select, tabs } from "../labkit";

const rad = (d: number): number => (d * Math.PI) / 180, deg = (r: number): number => (r * 180) / Math.PI;
const f = (x: number, n = 2): string => (Math.round(x * 10 ** n) / 10 ** n).toLocaleString(undefined, { maximumFractionDigits: n });

function square(root: HTMLElement): void {
  const b = num(10, 1, 60), c = num(39, 1, 2000);
  const fig = h("div", "sci-fig"), out = h("div", "lab-out");
  const draw = (): void => {
    const B = Math.max(0.5, +b.value || 0), Cv = Math.max(0.5, +c.value || 0), half = B / 2, big = Math.sqrt(Cv + half * half), x = big - half;
    const k = 220 / big, X = x * k, Hh = half * k, o = 20;
    fig.innerHTML = `<svg viewBox="0 0 ${260 + 20} 270" class="sci-svg" role="img" aria-label="A square of side x with a rectangle on two of its sides and a small square completing the corner"><rect x="${o}" y="${o}" width="${X}" height="${X}" class="sq-x"/><rect x="${o + X}" y="${o}" width="${Hh}" height="${X}" class="sq-r"/><rect x="${o}" y="${o + X}" width="${X}" height="${Hh}" class="sq-r"/><rect x="${o + X}" y="${o + X}" width="${Hh}" height="${Hh}" class="sq-c"/><text x="${o + X / 2}" y="${o + X / 2 + 5}" class="sq-t">x²</text><text x="${o + X + Hh / 2}" y="${o + X / 2 + 5}" class="sq-t">${f(half)}x</text><text x="${o + X / 2}" y="${o + X + Hh / 2 + 5}" class="sq-t">${f(half)}x</text><text x="${o + X + Hh / 2}" y="${o + X + Hh / 2 + 5}" class="sq-t">${f(half * half)}</text><text x="${o + X / 2}" y="${o - 6}" class="sq-l">x</text><text x="${o + X + Hh / 2}" y="${o - 6}" class="sq-l">${f(half)}</text></svg>`;
    out.innerHTML = `<p class="lab-big">x² + ${f(B)}x = ${f(Cv)}</p><ol class="sci-steps"><li>Halve the number of roots: ${f(B)} ÷ 2 = <b>${f(half)}</b>.</li><li>Multiply it by itself: ${f(half)} × ${f(half)} = <b>${f(half * half)}</b>. This is the small square that completes the figure.</li><li>Add it to the number: ${f(Cv)} + ${f(half * half)} = <b>${f(Cv + half * half)}</b>. This is the area of the whole large square.</li><li>Take its root: <b>${f(big, 4)}</b>. This is the side of the large square.</li><li>Take away the half you added: ${f(big, 4)} − ${f(half)} = <b>${f(x, 4)}</b>. This is the root, x.</li></ol><p><b>Check.</b> ${f(x, 4)}² + ${f(B)} × ${f(x, 4)} = ${f(x * x + B * x, 3)}.</p><p class="muted">The coloured pieces are the left side of the equation: the square x² and the two rectangles that together make ${f(B)}x. Their area is ${f(Cv)}. The grey corner is what must be added to make one square. Al-Khwarizmi works only with positive quantities, so the second, negative root that modern algebra also finds, ${f(-big - half, 4)}, does not appear.</p>`;
  };
  b.addEventListener("input", draw); c.addEventListener("input", draw);
  const row = h("div", "lab-row"); row.append(field("Number of roots (b)", b), field("The number (c)", c));
  const two = h("div", "lab-two"); two.append(fig, out);
  root.append(h("h2", "", "Completing the square"), h("p", "", "In his book on algebra, written in Baghdad in the early ninth century, al-Khwarizmi solves the case he states as a square and ten of its roots equal to thirty-nine. He gives a rule in words and then proves it with a figure. Change the numbers and the figure is redrawn to scale."), row, two);
  draw();
}

function earth(root: HTMLElement): void {
  const height = num(1000, 10, 9000, 10), dip = num(1.015, 0.01, 5, 0.001), unit = select([["m", "metres"], ["cubit", "cubits"]]);
  const out = h("div", "lab-out");
  const fig = h("div", "sci-fig", `<svg viewBox="0 0 300 250" class="sci-svg" role="img" aria-label="An observer on a mountain looks down to the horizon. The line of sight touches the Earth's surface; the angle between it and the horizontal is the dip."><circle cx="150" cy="330" r="230" class="er-globe"/><line x1="150" y1="330" x2="150" y2="62" class="er-r"/><line x1="150" y1="330" x2="271" y2="134" class="er-r"/><line x1="150" y1="62" x2="271" y2="134" class="er-sight"/><line x1="150" y1="62" x2="290" y2="62" class="er-h"/><path d="M 196 62 A 46 46 0 0 1 189.5 85.5" class="er-arc"/><text x="204" y="82" class="sq-l">dip θ</text><text x="140" y="84" class="sq-l" text-anchor="end">h</text><text x="140" y="220" class="sq-l" text-anchor="end">R</text><text x="222" y="240" class="sq-l">R</text><circle cx="150" cy="62" r="4" class="er-eye"/><circle cx="271" cy="134" r="3" class="er-eye"/><text x="150" y="50" class="sq-l" text-anchor="middle">observer</text><text x="280" y="150" class="sq-l">horizon</text></svg><p class="muted">Not to scale. The radius to the horizon point meets the line of sight at a right angle, so cos θ = R ÷ (R + h).</p>`);
  const draw = (): void => {
    const hh = +height.value || 0, th = rad(+dip.value || 0), R = (hh * Math.cos(th)) / (1 - Math.cos(th)), u = unit.value === "m" ? "m" : "cubits";
    out.innerHTML = `<p class="lab-big">R = h · cos θ ÷ (1 − cos θ)</p><ol class="sci-steps"><li>cos θ = cos ${f(+dip.value, 4)}° = <b>${Math.cos(th).toFixed(8)}</b></li><li>1 − cos θ = <b>${(1 - Math.cos(th)).toExponential(4)}</b></li><li>R = ${f(hh)} × ${Math.cos(th).toFixed(8)} ÷ ${(1 - Math.cos(th)).toExponential(4)} = <b>${f(R, 0)} ${u}</b>${unit.value === "m" ? ` = <b>${f(R / 1000, 0)} km</b>` : ""}</li></ol>${unit.value === "m" ? `<p>The modern mean radius is 6,371 km. Your figures give ${f((R / 6371000) * 100, 1)}% of it.</p>` : ""}<p><b>How sensitive is it?</b> A dip ${f(+dip.value * 1.02, 4)}° instead of ${f(+dip.value, 4)}°, an error of two parts in a hundred, changes the radius to ${f((hh * Math.cos(th * 1.02)) / (1 - Math.cos(th * 1.02)) / (unit.value === "m" ? 1000 : 1), 0)} ${unit.value === "m" ? "km" : "cubits"}. The whole result hangs on one small angle.</p>`;
  };
  for (const e of [height, dip, unit]) e.addEventListener("input", draw);
  const row = h("div", "lab-row"); row.append(field("Height of the mountain (h)", height), field("Unit", unit), field("Dip of the horizon (θ), degrees", dip));
  const two = h("div", "lab-two"); two.append(fig, out);
  root.append(h("h2", "", "The size of the Earth from one mountain"), h("p", "", "Earlier measurements needed two teams walking a long line across a plain. Al-Biruni, in the early eleventh century, describes a method that needs one observer: find the height of a mountain, climb it, and measure how far the horizon lies below the horizontal. He reports doing this near the fort of Nandana, in the Punjab, with a dip of 34 minutes of arc from a peak a little over 652 cubits high."), row, two,
    h("details", "lab-note", `<summary>How good was the result?</summary><p>The geometry is exact. The observation is hard: the dip is small, and light bends in the air near the horizon, which makes the horizon appear higher than it is and the Earth larger. To turn his figure into kilometres one must also know the length of his cubit, which is not certain. Historians of science therefore praise the method and treat claims that the result was accurate to a fraction of one per cent with caution. Try his numbers: 652 cubits and a dip of 0.5667°.</p>`));
  draw();
}

const MECCA = { lat: 21.4225, lon: 39.8262 };
const CITIES: [string, number, number][] = [["Cairo", 30.0444, 31.2357], ["Istanbul", 41.0082, 28.9784], ["Jakarta", -6.2088, 106.8456], ["Karachi", 24.8607, 67.0011], ["Lagos", 6.5244, 3.3792], ["London", 51.5074, -0.1278], ["New York", 40.7128, -74.006], ["Kuala Lumpur", 3.139, 101.6869], ["Dakar", 14.7167, -17.4677], ["Samarqand", 39.6542, 66.9597], ["Cordoba", 37.8882, -4.7794], ["Cape Town", -33.9249, 18.4241], ["Tokyo", 35.6762, 139.6503], ["Sydney", -33.8688, 151.2093]];
function qibla(root: HTMLElement): void {
  const lat = num(30.0444, -89, 89, 0.0001), lon = num(31.2357, -180, 180, 0.0001), city = select(CITIES.map((c, i) => [String(i), c[0]] as [string, string]));
  const out = h("div", "lab-out"), fig = h("div", "sci-fig");
  const draw = (): void => {
    const p = rad(+lat.value || 0), pm = rad(MECCA.lat), dl = rad(MECCA.lon - (+lon.value || 0));
    const y = Math.sin(dl), x = Math.cos(p) * Math.tan(pm) - Math.sin(p) * Math.cos(dl);
    const q = (deg(Math.atan2(y, x)) + 360) % 360;
    const a = Math.sin((pm - p) / 2) ** 2 + Math.cos(p) * Math.cos(pm) * Math.sin(dl / 2) ** 2, dist = 2 * 6371 * Math.asin(Math.sqrt(a));
    const names = ["north", "north-east", "east", "south-east", "south", "south-west", "west", "north-west"], name = names[Math.round(q / 45) % 8];
    const ticks = [0, 45, 90, 135, 180, 225, 270, 315].map((t) => `<line x1="130" y1="22" x2="130" y2="${t % 90 ? 30 : 36}" transform="rotate(${t} 130 130)" class="cp-t"/>`).join("");
    fig.innerHTML = `<svg viewBox="0 0 260 260" class="sci-svg" role="img" aria-label="A compass with an arrow pointing ${f(q, 1)} degrees from north"><circle cx="130" cy="130" r="108" class="cp-ring"/>${ticks}<text x="130" y="16" class="sq-l" text-anchor="middle">N</text><text x="250" y="135" class="sq-l" text-anchor="middle">E</text><text x="130" y="256" class="sq-l" text-anchor="middle">S</text><text x="10" y="135" class="sq-l" text-anchor="middle">W</text><g transform="rotate(${q} 130 130)"><line x1="130" y1="130" x2="130" y2="38" class="cp-arrow"/><path d="M130 26 L122 46 L138 46 Z" class="cp-head"/></g><circle cx="130" cy="130" r="5" class="er-eye"/></svg>`;
    out.innerHTML = `<p class="lab-big">${f(q, 1)}° from true north, towards the ${name}</p><p>Distance along the great circle: about <b>${f(dist, 0)} km</b>.</p><ol class="sci-steps"><li>Difference in longitude, Mecca minus your place: Δλ = <b>${f(deg(dl), 4)}°</b></li><li>tan q = sin Δλ ÷ (cos φ · tan φ<sub>M</sub> − sin φ · cos Δλ), where φ is your latitude and φ<sub>M</sub> = 21.4225° is that of Mecca.</li><li>Numerator ${y.toFixed(5)}; denominator ${x.toFixed(5)}; q = <b>${f(q, 2)}°</b>, measured clockwise from north.</li></ol><p class="muted">The bearing is along the great circle, the shortest path on a sphere, which is why from North America it points north-east and not south-east. A magnetic compass does not point to true north; the difference varies from place to place.</p>`;
  };
  city.addEventListener("change", () => { const c = CITIES[+city.value]; lat.value = String(c[1]); lon.value = String(c[2]); draw(); });
  lat.addEventListener("input", draw); lon.addEventListener("input", draw);
  const row = h("div", "lab-row"); row.append(field("A city", city), field("Latitude (north positive)", lat), field("Longitude (east positive)", lon));
  const two = h("div", "lab-two"); two.append(fig, out);
  root.append(h("h2", "", "The direction of the qibla"), h("p", "", "Finding the direction of Mecca from a distant city is a problem on a sphere. The astronomers of the ninth to eleventh centuries, among them Habash al-Hasib and al-Biruni, solved it exactly with spherical trigonometry and tabulated the answer for many cities. The formula below is the modern statement of that solution."), row, two);
  draw();
}

export function mount(el: HTMLElement): void {
  const [p1, p2, p3] = tabs(el, ["Completing the square", "The size of the Earth", "The qibla"]);
  square(p1); earth(p2); qibla(p3);
}
