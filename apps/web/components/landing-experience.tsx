"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { HeartbeatControl } from "./heartbeat-control";

const copy = {
  tr: {
    languageName: "English",
    languageCode: "EN",
    proposition: "Stil içeriden başlar.",
    intro: "Görünmeyen ilk katman.",
    introSecond: "Gerisi yaklaştıkça.",
    status: "İlk koleksiyon hazırlanıyor.",
    statusNote: "Doğru his. Doğru kalıp. Acele etmeden.",
    detailPrompt: "yaklaş.",
    detailBody:
      "Bazı detaylar uzaktan yalnızca core görünür. Dokununca ikinci satır kendini belli eder.",
    reveal: "ikinci satırı göster",
    hide: "ikinci satırı gizle",
    sound: {
      enable: "Sessiz kalp sesini aç",
      disable: "Kalp sesini kapat",
      on: "pıt pıt açık",
      off: "pıt pıt kapalı",
    },
    legal: "core konfection · İstanbul",
    availability: "Türkiye · yakında",
  },
  en: {
    languageName: "Türkçe",
    languageCode: "TR",
    proposition: "Style starts within.",
    intro: "The first unseen layer.",
    introSecond: "The rest comes closer.",
    status: "The first collection is taking shape.",
    statusNote: "The right feel. The right fit. Without rushing.",
    detailPrompt: "come closer.",
    detailBody:
      "From a distance, some details only read as core. Touch reveals the second line.",
    reveal: "show the second line",
    hide: "hide the second line",
    sound: {
      enable: "Turn on the quiet heartbeat",
      disable: "Turn off the heartbeat",
      on: "heartbeat on",
      off: "heartbeat off",
    },
    legal: "core konfection · Istanbul",
    availability: "Türkiye · coming soon",
  },
} as const;

type Locale = keyof typeof copy;

export function LandingExperience() {
  const [locale, setLocale] = useState<Locale>("tr");
  const [detailOpen, setDetailOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const text = copy[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const motionDuration = reduceMotion ? 0 : 0.7;

  return (
    <main className="site-shell">
      <div className="paper-grain" aria-hidden="true" />

      <header className="site-header">
        <a className="wordmark" href="#top" aria-label="core, ana sayfa">
          core
        </a>

        <div className="header-controls">
          <button
            type="button"
            className="language-control"
            aria-label={`${text.languageName} diline geç`}
            onClick={() => setLocale(locale === "tr" ? "en" : "tr")}
          >
            <span aria-hidden="true">{locale.toUpperCase()}</span>
            <span className="language-divider" aria-hidden="true" />
            <span>{text.languageCode}</span>
          </button>
          <HeartbeatControl labels={text.sound} />
        </div>
      </header>

      <section className="hero" id="top" aria-labelledby="hero-title">
        <div className="hero-index" aria-hidden="true">
          01—27
        </div>

        <motion.div
          className="hero-word"
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: motionDuration, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 id="hero-title">core</h1>
          <p>an understatement.</p>
        </motion.div>

        <motion.div
          className="hero-copy"
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: motionDuration,
            delay: reduceMotion ? 0 : 0.15,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <p className="proposition">{text.proposition}</p>
          <p className="intro">
            {text.intro}
            <br />
            {text.introSecond}
          </p>
        </motion.div>

        <div className="status-line">
          <span className="status-dot" aria-hidden="true" />
          <div>
            <p>{text.status}</p>
            <span>{text.statusNote}</span>
          </div>
        </div>
      </section>

      <section className="second-line-section" aria-labelledby="second-line-title">
        <p className="section-kicker">core / second line</p>

        <button
          type="button"
          className={`second-line-trigger${detailOpen ? " is-open" : ""}`}
          aria-expanded={detailOpen}
          aria-controls="second-line-detail"
          aria-label={detailOpen ? text.hide : text.reveal}
          onClick={() => setDetailOpen((current) => !current)}
        >
          <span className="second-line-core">core</span>
          <span className="second-line-reveal" aria-hidden={!detailOpen}>
            {text.detailPrompt}
          </span>
          <span className="plus-mark" aria-hidden="true">
            {detailOpen ? "−" : "+"}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {detailOpen ? (
            <motion.p
              id="second-line-detail"
              className="second-line-detail"
              initial={reduceMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
              transition={{ duration: reduceMotion ? 0 : 0.35 }}
            >
              {text.detailBody}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </section>

      <footer className="site-footer">
        <p>{text.legal}</p>
        <p>{text.availability}</p>
      </footer>
    </main>
  );
}
