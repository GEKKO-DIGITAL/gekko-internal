"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const CHARS_PER_TICK = 3;
const TICK_MS = 16;

/** Length of the text both strings start with. */
function commonPrefix(a, b) {
  const max = Math.min(a.length, b.length);
  let i = 0;
  while (i < max && a[i] === b[i]) i += 1;
  return i;
}

/**
 * Reveal `text` like typing. When the text changes, only the part that
 * differs from what was already shown is typed again. People who prefer
 * reduced motion always see the full text.
 *
 * @param {string} text Full text to show.
 * @returns {{ typed: string, typing: boolean, restart: () => void }}
 */
export default function useTypewriter(text) {
  const [count, setCount] = useState(text.length);
  const previous = useRef(text);
  const reduced = useRef(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = query.matches;
    const onChange = (event) => {
      reduced.current = event.matches;
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const keep = reduced.current
      ? text.length
      : commonPrefix(previous.current, text);
    previous.current = text;
    setCount((current) =>
      reduced.current ? text.length : Math.min(current, keep),
    );
  }, [text]);

  const typing = count < text.length;

  useEffect(() => {
    if (!typing) return undefined;
    const id = setInterval(() => {
      setCount((current) => Math.min(text.length, current + CHARS_PER_TICK));
    }, TICK_MS);
    return () => clearInterval(id);
  }, [typing, text]);

  const restart = useCallback(() => {
    if (!reduced.current) setCount(0);
  }, []);

  return { typed: text.slice(0, count), typing, restart };
}
