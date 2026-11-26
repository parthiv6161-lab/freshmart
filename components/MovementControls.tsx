"use client";

import { useCallback, useEffect, useRef, type MutableRefObject } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Keyboard,
  Square,
  Zap,
} from "lucide-react";
import { inputState } from "@/lib/inputState";
import {
  stopManualMovement,
  updateManualMovement,
  updateNavigation,
  type ManualMovementInput,
  type StoreControls,
} from "@/lib/storeNavigation";

interface MovementControlsProps {
  controlsRef: MutableRefObject<StoreControls>;
  paused?: boolean;
}

type TouchAction = "forward" | "backward" | "left" | "right" | "stop" | "boost";

const FORWARD_KEYS = new Set(["KeyW", "ArrowUp"]);
const BACKWARD_KEYS = new Set(["KeyS", "ArrowDown"]);
const LEFT_KEYS = new Set(["KeyA", "ArrowLeft"]);
const RIGHT_KEYS = new Set(["KeyD", "ArrowRight"]);
const BOOST_KEYS = new Set(["ShiftLeft", "ShiftRight"]);
const HANDLED_KEYS = new Set([
  ...FORWARD_KEYS,
  ...BACKWARD_KEYS,
  ...LEFT_KEYS,
  ...RIGHT_KEYS,
  ...BOOST_KEYS,
  "Space",
]);

let activeController: symbol | null = null;

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return (
    tag === "input" ||
    tag === "textarea" ||
    tag === "select" ||
    target.isContentEditable ||
    target.closest('[contenteditable="true"]') !== null
  );
}

function neutralInput(): ManualMovementInput {
  return { forward: 0, steer: 0, boost: false, stop: false };
}

function capturePointer(target: HTMLElement, pointerId: number): void {
  try {
    target.setPointerCapture(pointerId);
  } catch {
    return;
  }
}

export function MovementControls({ controlsRef, paused = false }: MovementControlsProps) {
  const pressedKeys = useRef<Set<string>>(new Set());
  const touchActions = useRef<Set<TouchAction>>(new Set());
  const inputRef = useRef<ManualMovementInput>(neutralInput());

  const syncInput = useCallback(() => {
    if (paused) {
      inputRef.current = neutralInput();
    } else {
      const keys = pressedKeys.current;
      const touch = touchActions.current;
      const forwardPressed =
        FORWARD_KEYS.has([...keys].find((code) => FORWARD_KEYS.has(code)) ?? "") ||
        touch.has("forward");
      const backwardPressed =
        BACKWARD_KEYS.has([...keys].find((code) => BACKWARD_KEYS.has(code)) ?? "") ||
        touch.has("backward");
      const leftPressed =
        LEFT_KEYS.has([...keys].find((code) => LEFT_KEYS.has(code)) ?? "") ||
        touch.has("left");
      const rightPressed =
        RIGHT_KEYS.has([...keys].find((code) => RIGHT_KEYS.has(code)) ?? "") ||
        touch.has("right");

      inputRef.current = {
        forward: Number(forwardPressed) - Number(backwardPressed),
        steer: Number(leftPressed) - Number(rightPressed),
        boost: [...keys].some((code) => BOOST_KEYS.has(code)) || touch.has("boost"),
        stop: keys.has("Space") || touch.has("stop"),
      };
    }

    if (process.env.NODE_ENV !== "production") {
      (window as unknown as { __freshmartInput?: Record<string, unknown> }).__freshmartInput = {
        keys: [...pressedKeys.current],
        touches: [...touchActions.current],
        input: { ...inputRef.current },
        step: (delta: number) => {
          const step = Math.min(0.05, Math.max(0, delta));
          if (paused) {
            stopManualMovement(controlsRef.current);
            inputState.isMoving = false;
            return;
          }
          updateNavigation(controlsRef.current, step);
          const active = updateManualMovement(controlsRef.current, inputRef.current, step);
          inputState.isMoving =
            active &&
            controlsRef.current.navigation.phase === "idle" &&
            Math.abs(controlsRef.current.navigation.speed) > 0.3;
        },
      };
    }
  }, [controlsRef, paused]);

  const setTouchAction = useCallback(
    (action: TouchAction, active: boolean) => {
      if (active) touchActions.current.add(action);
      else touchActions.current.delete(action);
      syncInput();
    },
    [syncInput],
  );

  useEffect(() => {
    const token = Symbol("freshmart-movement-controller");
    if (activeController) return;
    activeController = token;

    const pressed = pressedKeys.current;
    const touched = touchActions.current;
    const controls = controlsRef.current;
    let frame = 0;
    let last = performance.now();

    const onKeyDown = (event: KeyboardEvent) => {
      if (isTypingTarget(event.target)) return;
      if (!HANDLED_KEYS.has(event.code)) return;
      event.preventDefault();
      pressed.add(event.code);
      syncInput();
    };

    const onKeyUp = (event: KeyboardEvent) => {
      if (!HANDLED_KEYS.has(event.code)) return;
      event.preventDefault();
      pressed.delete(event.code);
      syncInput();
    };

    const onBlur = () => {
      pressed.clear();
      touched.clear();
      syncInput();
      stopManualMovement(controls);
      inputState.isMoving = false;
    };

    const update = (now: number) => {
      const delta = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      if (paused) {
        stopManualMovement(controls);
        inputState.isMoving = false;
      } else {
        updateNavigation(controls, delta);
        const active = updateManualMovement(controls, inputRef.current, delta);
        inputState.isMoving =
          active &&
          controls.navigation.phase === "idle" &&
          Math.abs(controls.navigation.speed) > 0.3;
      }

      frame = requestAnimationFrame(update);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    frame = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      pressed.clear();
      touched.clear();
      syncInput();
      stopManualMovement(controls);
      inputState.isMoving = false;
      if (activeController === token) activeController = null;
    };
  }, [controlsRef, paused, syncInput]);

  const directionButtons: Array<{
    action: TouchAction;
    label: string;
    Icon: typeof ArrowUp;
    className: string;
  }> = [
    {
      action: "forward",
      label: "Move forward",
      Icon: ArrowUp,
      className: "col-start-2 row-start-1",
    },
    {
      action: "left",
      label: "Turn left",
      Icon: ArrowLeft,
      className: "col-start-1 row-start-2",
    },
    {
      action: "stop",
      label: "Stop trolley",
      Icon: Square,
      className: "col-start-2 row-start-2",
    },
    {
      action: "right",
      label: "Turn right",
      Icon: ArrowRight,
      className: "col-start-3 row-start-2",
    },
    {
      action: "backward",
      label: "Move backward",
      Icon: ArrowDown,
      className: "col-start-2 row-start-3",
    },
  ];

  return (
    <>
      <div className="pointer-events-none absolute bottom-[132px] left-4 z-30 hidden items-center gap-2 rounded-2xl glass px-3 py-2 text-[10px] font-semibold text-forest-700 shadow-sm lg:flex">
        <Keyboard size={14} />
        <span>WASD / arrows to drive · Shift to boost · Space to stop</span>
      </div>

      <div className="pointer-events-none absolute bottom-[146px] left-3 z-30 lg:hidden">
        <div className="pointer-events-auto grid h-[132px] w-[132px] grid-cols-3 grid-rows-3 touch-none select-none gap-1 rounded-[28px] glass p-2 shadow-md">
          {directionButtons.map(({ action, label, Icon, className }) => (
            <button
              key={action}
              type="button"
              aria-label={label}
              className={`${className} flex items-center justify-center rounded-2xl border border-forest-100 bg-white/80 text-forest-700 shadow-sm active:scale-95 active:bg-forest active:text-white`}
              onPointerDown={(event) => {
                event.preventDefault();
                capturePointer(event.currentTarget, event.pointerId);
                setTouchAction(action, true);
              }}
              onPointerUp={(event) => {
                event.preventDefault();
                setTouchAction(action, false);
              }}
              onPointerCancel={() => setTouchAction(action, false)}
              onLostPointerCapture={() => setTouchAction(action, false)}
              onContextMenu={(event) => event.preventDefault()}
            >
              <Icon size={18} />
            </button>
          ))}
          <button
            type="button"
            aria-label="Boost speed"
            className="col-start-3 row-start-3 flex items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-700 shadow-sm active:scale-95"
            onPointerDown={(event) => {
              event.preventDefault();
              capturePointer(event.currentTarget, event.pointerId);
              setTouchAction("boost", true);
            }}
            onPointerUp={(event) => {
              event.preventDefault();
              setTouchAction("boost", false);
            }}
            onPointerCancel={() => setTouchAction("boost", false)}
            onLostPointerCapture={() => setTouchAction("boost", false)}
            onContextMenu={(event) => event.preventDefault()}
          >
            <Zap size={18} />
          </button>
        </div>
      </div>
    </>
  );
}
