"use client";

import { useLayoutEffect, type RefObject } from "react";
import { createScope } from "animejs";

/**
 * Runs anime.js animations inside one element and undoes them when it goes away. They run again
 * when `play` changes, so define it outside the component or wrap it in useCallback.
 * People who ask their device for less motion see the finished state straight away.
 */
export function useAnimations<T extends Element>(root: RefObject<T | null>, play: (root: T) => void) {
  useLayoutEffect(() => {
    const element = root.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scope = createScope({ root: element as unknown as HTMLElement }).add(() => play(element));
    return () => {
      scope.revert();
    };
  }, [root, play]);
}
