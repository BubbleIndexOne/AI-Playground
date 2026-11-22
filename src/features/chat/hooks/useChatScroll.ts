/**
 * @fileoverview Custom hook managing chat message container scrolling,
 * distance-from-bottom detection, and smooth auto-scroll routines.
 */

import { useRef, useState } from 'react';

const SCROLL_THRESHOLD_PX = 150;
const SMOOTH_SCROLL_DELAY_MS = 10;

export function useChatScroll() {
  const messageContainerRef = useRef<HTMLDivElement>(null);
  const [showScrollBottom, setShowScrollBottom] = useState(false);

  const handleMessageScroll = () => {
    const el = messageContainerRef.current;
    if (!el) return;
    const isFar = el.scrollHeight - el.scrollTop - el.clientHeight > SCROLL_THRESHOLD_PX;
    setShowScrollBottom(isFar);
  };

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    const el = messageContainerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
  };

  const triggerAutoScroll = () => {
    setTimeout(() => scrollToBottom('smooth'), SMOOTH_SCROLL_DELAY_MS);
  };

  return {
    messageContainerRef,
    showScrollBottom,
    handleMessageScroll,
    scrollToBottom,
    triggerAutoScroll,
  };
}
