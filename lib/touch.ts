"use client";

import { useRef } from "react";

// Toddler-friendly tap.
//
// Little fingers don't "click": they graze, swipe fast, drag, and machine-gun
// the screen. A real `click` only fires when a press and release land on the
// same spot without moving — so a quick swipe or a wobble misses entirely, and
// the child taps a happy picture and nothing happens.
//
// So we respond on *pointer-down*: the instant a finger touches, before the
// browser decides the gesture was a swipe or scroll. That makes grazes, swipes
// and the start of a drag all count as a tap.
//
// It also guards two things:
//   - machine-gun repeats on the same target are collapsed to one response per
//     ~350ms, so rapid pressing doesn't stack a pile-up of voices.
//   - the synthetic `click` that a browser fires after a touch is swallowed, so
//     a tap never counts twice (even on a long press-and-hold). A `click` with
//     no preceding pointer-down is a real keyboard / screen-reader activation,
//     so that one is still let through.
export function useToddlerTap() {
  const lastFire = useRef<Map<string, number>>(new Map());
  const pointerHandled = useRef<Set<string>>(new Set());

  return (key: string, handler: () => void) => {
    const fire = () => {
      const now = Date.now();
      const prev = lastFire.current.get(key) ?? 0;
      if (now - prev < 350) return; // collapse rapid repeats
      lastFire.current.set(key, now);
      handler();
    };
    return {
      onPointerDown: () => {
        pointerHandled.current.add(key);
        fire();
      },
      onClick: () => {
        // Paired click after a touch/mouse press — already handled above.
        if (pointerHandled.current.delete(key)) return;
        // No pointer-down came first: keyboard or assistive-tech activation.
        fire();
      },
    };
  };
}
