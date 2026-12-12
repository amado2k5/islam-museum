// The touch controls drawn over the sea.
//
// A stick at the lower left swims forward, back and sideways; buttons at the lower right rise, dive and tow. Every
// control keeps its own pointer, so the finger on the stick and the finger turning the view do not end one another,
// and a touch cancelled by the browser never leaves the diver swimming by itself.
import type { Strings } from "./plaques";
import { stickVector, TouchInput } from "./touch";

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = cls;
  return node;
};

export class TouchControls {
  private readonly root = el("div", "touch-controls");
  private readonly stick = el("div", "touch-stick");
  private readonly thumb = el("div", "touch-stick-thumb");
  private stickPointer: number | null = null;
  private centreX = 0;
  private centreY = 0;
  private readonly releaseHolds: (() => void)[] = [];

  constructor(parent: HTMLElement, private readonly input: TouchInput, t: Strings) {
    this.root.setAttribute("role", "group");
    this.root.setAttribute("aria-label", t.touch_controls!);
    this.stick.setAttribute("role", "group");
    this.stick.setAttribute("aria-label", t.touch_move!);
    this.thumb.setAttribute("aria-hidden", "true");
    this.stick.append(this.thumb);

    const flight = el("div", "touch-flight");
    const boost = this.button("touch-boost", "»", t.touch_boost!);
    const up = this.button("touch-up", "▲", t.touch_up!);
    const down = this.button("touch-down", "▼", t.touch_down!);
    flight.append(boost, up, down);
    this.root.append(this.stick, flight);
    parent.append(this.root);

    this.hold(boost, (held) => input.setFast(held));
    this.hold(up, (held) => input.setAscending(held));
    this.hold(down, (held) => input.setDescending(held));

    this.stick.addEventListener("pointerdown", this.stickDown);
    this.stick.addEventListener("pointermove", this.stickMove);
    this.stick.addEventListener("pointerup", this.stickEnd);
    this.stick.addEventListener("pointercancel", this.stickEnd);
    this.stick.addEventListener("lostpointercapture", this.stickEnd);
    this.stick.addEventListener("contextmenu", (e) => e.preventDefault());
    addEventListener("blur", this.releaseAll);
  }

  destroy(): void {
    removeEventListener("blur", this.releaseAll);
    this.input.reset();
    this.root.remove();
  }

  private button(cls: string, text: string, label: string): HTMLButtonElement {
    const button = el("button", `touch-button ${cls}`);
    button.type = "button";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    return button;
  }

  private hold(button: HTMLButtonElement, set: (held: boolean) => void): void {
    const pointers = new Set<number>();
    const update = (): void => {
      const held = pointers.size > 0;
      set(held);
      button.classList.toggle("held", held);
    };
    this.releaseHolds.push(() => {
      pointers.clear();
      update();
    });
    button.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      e.stopPropagation();
      button.setPointerCapture(e.pointerId);
      pointers.add(e.pointerId);
      update();
    });
    const end = (e: PointerEvent): void => {
      if (!pointers.delete(e.pointerId)) return;
      e.preventDefault();
      e.stopPropagation();
      update();
    };
    button.addEventListener("pointerup", end);
    button.addEventListener("pointercancel", end);
    button.addEventListener("lostpointercapture", end);
    button.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  private stickDown = (e: PointerEvent): void => {
    if (this.stickPointer !== null) return;
    e.preventDefault();
    e.stopPropagation();
    this.stickPointer = e.pointerId;
    this.stick.setPointerCapture(e.pointerId);
    const box = this.stick.getBoundingClientRect();
    this.centreX = box.left + box.width / 2;
    this.centreY = box.top + box.height / 2;
    this.stick.classList.add("held");
    this.moveStick(e);
  };

  private stickMove = (e: PointerEvent): void => {
    if (e.pointerId !== this.stickPointer) return;
    e.preventDefault();
    e.stopPropagation();
    this.moveStick(e);
  };

  private stickEnd = (e: PointerEvent): void => {
    if (e.pointerId !== this.stickPointer) return;
    e.preventDefault();
    e.stopPropagation();
    this.releaseStick();
  };

  private releaseAll = (): void => {
    this.releaseStick();
    for (const release of this.releaseHolds) release();
  };

  private releaseStick(): void {
    if (this.stickPointer === null) return;
    this.stickPointer = null;
    this.stick.classList.remove("held");
    this.input.setStick(0, 0);
    this.thumb.style.transform = "translate(-50%, -50%)";
  }

  private moveStick(e: PointerEvent): void {
    const box = this.stick.getBoundingClientRect();
    const radius = box.width / 2;
    const dx = e.clientX - this.centreX;
    const dy = e.clientY - this.centreY;
    const vector = stickVector(dx, dy, radius);
    this.input.setStick(vector.f, vector.s);
    const distance = Math.hypot(dx, dy);
    const shown = distance > radius ? radius / distance : 1;
    this.thumb.style.transform = `translate(calc(-50% + ${dx * shown}px), calc(-50% + ${dy * shown}px))`;
  }
}
