"use client";

import { useEffect, type RefObject } from "react";
import { REFERRER_KEY } from "./visit-log-keys";

// 방문 기록을 받는 서버 주소. 비워 두면 아무것도 보내지 않는다.
export const VISIT_LOG_URL = process.env.NEXT_PUBLIC_VISIT_LOG_URL ?? "https://portfolio-visit-log.genius1998.workers.dev";
const OFF = "visit-log-off", SESSION = "visit-log-session";

type VisitEvent = { type: "view" | "leave" | "click" | "play"; page: string; label?: string; target?: string; seconds?: number; scroll?: number; referrer?: string; source?: string };

// 저장소를 막아 둔 브라우저에서도 사이트가 멈추지 않게 한다.
function attempt<T>(read: () => T, fallback: T): T { try { return read(); } catch { return fallback; } }
const visitLogOff = () => attempt(() => localStorage.getItem(OFF) === "1", false);
/** 주소에 ?log=off를 붙여 열면 그 브라우저의 기록을 끄고, ?log=on이면 다시 켠다. */
const applyLogSwitch = () => attempt(() => {
  const value = new URLSearchParams(window.location.search).get("log");
  if (value === "off") localStorage.setItem(OFF, "1");
  if (value === "on") localStorage.removeItem(OFF);
}, undefined);

/** 상세 주소에서 메인 화면으로 넘어가기 전에, 처음 들어온 곳을 남겨 둔다. */
export const keepReferrer = () => attempt(() => { if (document.referrer) sessionStorage.setItem(REFERRER_KEY, document.referrer); }, undefined);

let fallbackSession = "";
function session() {
  return attempt(() => {
    const id = sessionStorage.getItem(SESSION) || crypto.randomUUID();
    sessionStorage.setItem(SESSION, id);
    return id;
  }, fallbackSession ||= crypto.randomUUID());
}
function send(event: VisitEvent) {
  if (!VISIT_LOG_URL || visitLogOff()) return;
  navigator.sendBeacon(`${VISIT_LOG_URL}/v`, JSON.stringify({ session: session(), ...event }));
}

/** 지금 보는 화면, 읽은 시간과 깊이, 누른 것을 기록한다. */
export function useVisitLog(root: RefObject<HTMLElement | null>, page: string) {
  useEffect(() => {
    const el = root.current;
    if (!el || !VISIT_LOG_URL) return;
    applyLogSwitch();
    let viewed = false, since = 0, scroll = 0, label = "";

    const onScroll = (event: Event) => {
      const box = event.target;
      if (!(box instanceof HTMLElement) || !box.matches(".browser-main,.detail-body")) return;
      const range = box.scrollHeight - box.clientHeight;
      if (range <= 0) return;
      scroll = Math.max(scroll, Math.round(box.scrollTop / range * 100));
      const line = box.getBoundingClientRect().top + box.clientHeight / 2;
      for (const section of box.querySelectorAll<HTMLElement>("[data-reading-section]")) {
        if (section.getBoundingClientRect().top <= line) label = section.querySelector("h3")?.lastChild?.textContent || label;
      }
    };
    const leave = () => {
      if (!viewed || !since) return;
      const seconds = Math.round((Date.now() - since) / 1000);
      since = 0;
      if (seconds > 0) send({ type: "leave", page, seconds, scroll, label });
    };
    const onVisibility = () => { if (document.visibilityState === "hidden") leave(); else since = Date.now(); };
    const onClick = (event: MouseEvent) => {
      const hit = event.target instanceof Element ? event.target.closest<HTMLElement>("a,button") : null;
      // 화면 안 이동은 view로 남으므로 바깥 링크와 버튼만 기록한다.
      if (!hit || hit.getAttribute("href")?.startsWith("#")) return;
      const name = (hit.getAttribute("aria-label") || hit.querySelector("b")?.textContent || hit.textContent || "").replace(/\s+/g, " ").trim();
      send({ type: "click", page, label: name, target: hit instanceof HTMLAnchorElement ? hit.href : undefined });
    };
    const onPlay = (event: Event) => {
      if (event.target instanceof HTMLVideoElement) send({ type: "play", page, label: event.target.getAttribute("aria-label") || "영상" });
    };

    // 주소의 #값을 읽기 전 첫 화면이 잠깐 선택되므로, 머문 화면만 센다.
    const timer = window.setTimeout(() => {
      viewed = true;
      since = document.visibilityState === "visible" ? Date.now() : 0;
      const from = document.referrer.startsWith(window.location.origin) ? attempt(() => sessionStorage.getItem(REFERRER_KEY), null) : document.referrer;
      send({ type: "view", page, referrer: from || undefined, source: new URLSearchParams(window.location.search).get("from") || undefined });
    }, 400);
    el.addEventListener("scroll", onScroll, { capture: true, passive: true });
    el.addEventListener("click", onClick, { capture: true });
    el.addEventListener("play", onPlay, { capture: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearTimeout(timer);
      leave();
      el.removeEventListener("scroll", onScroll, { capture: true });
      el.removeEventListener("click", onClick, { capture: true });
      el.removeEventListener("play", onPlay, { capture: true });
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [root, page]);
}
