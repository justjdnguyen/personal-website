"use client";
import { useEffect, useState } from "react";

const ROLES = [
  "Software Engineer",
  "Data Engineer",
  "Full Stack Developer",
  "Cloud Platform Engineer",
];

export default function TypewriterRole() {
  const [wordIdx, setWordIdx] = useState(0);
  const [displayed, setDisplayed] = useState(ROLES[0]);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const target = ROLES[wordIdx];
    let timeout;
    if (typing) {
      if (displayed.length < target.length) {
        timeout = setTimeout(
          () => setDisplayed(target.slice(0, displayed.length + 1)),
          55
        );
      } else {
        timeout = setTimeout(() => setTyping(false), 2200);
      }
    } else {
      if (displayed.length > 0) {
        timeout = setTimeout(
          () => setDisplayed(displayed.slice(0, -1)),
          28
        );
      } else {
        setWordIdx((i) => (i + 1) % ROLES.length);
        setTyping(true);
      }
    }
    return () => clearTimeout(timeout);
  }, [displayed, typing, wordIdx]);

  return (
    <span className="font-outfit text-lg text-stone-600">
      {displayed}
      <span className="cursor-blink text-stone-400 ml-0.5" aria-hidden="true">
        |
      </span>
    </span>
  );
}
