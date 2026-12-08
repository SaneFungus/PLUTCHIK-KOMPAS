export interface ReviewerAppContext {
  view?: string;
  subview?: string;
  modals?: string[];
  [key: string]: unknown;
}

export interface ReviewerOverlayConfig {
  appName?: string;
  appVersion?: string;
  storagePrefix?: string;
  triggerSelector?: string | null;
  holdDurationMs?: number;
  holdMoveTolerancePx?: number;
  urlParam?: string;
  enableHotkey?: boolean;
  zIndex?: number;
  getAppContext?: (() => ReviewerAppContext) | null;
  onNotify?: ((msg: string) => void) | null;
  onHaptic?: ((pattern: number | number[]) => void) | null;
}

export interface ReviewerOverlayController {
  enable: () => void;
  disable: () => void;
  toggle: () => void;
  open: () => void;
}

export function initReviewerOverlay(
  userConfig?: ReviewerOverlayConfig
): ReviewerOverlayController;
