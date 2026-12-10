import { useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';

export function useDebounce(value, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return v;
}

/** Types and deletes through a list of phrases. Shows the first phrase statically when motion is reduced. */
export function useTyping(words, { speed = 70, pause = 1500 } = {}) {
  const reduced = useReducedMotion();
  const [text, setText] = useState('');
  const list = words?.length ? words : [''];

  useEffect(() => {
    if (reduced) return undefined;
    let i = 0;
    let n = 0;
    let deleting = false;
    let timer;
    const tick = () => {
      const word = list[i % list.length];
      n += deleting ? -1 : 1;
      setText(word.slice(0, n));
      let delay = deleting ? speed / 2 : speed;
      if (!deleting && n === word.length) { deleting = true; delay = pause; }
      else if (deleting && n === 0) { deleting = false; i += 1; delay = 350; }
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 400);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, list.join('|'), speed, pause]);

  return reduced ? list[0] : text;
}

/** Counts from 0 to `target` the first time the element scrolls into view. */
export function useCountUp(target, duration = 1200) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduced = useReducedMotion();
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return undefined;
    if (reduced || !target) { setValue(target); return undefined; }
    let raf;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      setValue(Math.round((1 - (1 - p) ** 3) * target));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, target, duration, reduced]);

  return [ref, value];
}

/** Returns the id of the section currently under the top of the viewport. */
export function useActiveSection(ids) {
  const [active, setActive] = useState('');
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return undefined;
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps
  return active;
}

export function useScrollTop(threshold = 500) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > threshold);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [threshold]);
  return show;
}
