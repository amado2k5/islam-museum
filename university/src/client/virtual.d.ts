declare module "virtual:labs" {
  export const LABS: Record<string, () => Promise<{ mount(el: HTMLElement): void | Promise<void> }>>;
}
