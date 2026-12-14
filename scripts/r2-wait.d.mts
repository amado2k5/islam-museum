type Run = { path: string; id: number; display_title?: string };
export function blocksCleanup(run: Run, environment: string): boolean;
export function waitForPublishers(environment: string, list: (status: string) => Run[], pause?: (ms: number) => Promise<void>): Promise<void>;
