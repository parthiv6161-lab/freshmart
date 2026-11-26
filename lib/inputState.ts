export const inputState = {
  suppressProductClickUntil: 0,
  isMoving: false,
  pointerOverProduct: false,
};

export function suppressProductClicks(duration = 450): void {
  if (typeof performance === "undefined") return;
  inputState.suppressProductClickUntil = Math.max(
    inputState.suppressProductClickUntil,
    performance.now() + duration,
  );
}
