"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { FitFinder } from "./fit-finder";
import { HeartbeatControl } from "./heartbeat-control";

const copy = {
  tr: {
    languageName: "English",
    languageCode: "EN",
    nav: ["Koleksiyonlar", "Kumaş indeksi", "Fit Lab", "Manifesto"],
    hero: {
      eyebrow: "Erkek iç giyim · İstanbul",
      title: "Stil içeriden başlar.",
      body: "İlk katman. En kişisel olan. Sessiz, güçlü ve gerçek hayat için tasarlandı.",
      primary: "İlk katmanı keşfet",
      secondary: "Fit Lab’e git",
      status: "İlk koleksiyon geliştiriliyor",
      statusNote: "Satış henüz açık değil.",
    },
    collection: {
      kicker: "01 · Koleksiyon dünyaları",
      title: "Aynı öz. Farklı ritimler.",
      body: "Her seri kendi hissine, kullanım alanına ve ikinci satırına sahip. İlk üretim seçkisi numune ve kalıp testlerinden sonra kesinleşecek.",
    },
    fabric: {
      kicker: "02 · Core Fabric Index",
      title: "Hissi ölçülebilir kıl.",
      body: "Yumuşaklık, esneklik ve nefes alma değerleri numune testlerinden gelen gerçek verilerle güncellenecek.",
      labels: ["Yumuşaklık", "Esneklik", "Nefes"],
      draft: "Numune verisi bekleniyor",
    },
    fit: {
      kicker: "03 · Fit Lab",
      title: "Beden değil, duruş seç.",
      body: "İlk sürüm ölçülerini ve kullanım tercihini ürünün gerçek kalıbıyla eşleştirecek. Fotoğraflı sanal deneme daha sonra, açık izin ve güvenli silme altyapısıyla gelecek.",
    },
    second: {
      kicker: "04 · Second Line System",
      title: "Yaklaşınca başka bir şey söyler.",
      body: "Üst satır her zaman core. İkinci satır koleksiyonu, ruh hâlini ya da küçük bir mesajı yalnızca gerektiğinde gösterir.",
      reveal: "ikinci satırı göster",
      hide: "ikinci satırı gizle",
      value: "moon",
    },
    story: {
      kicker: "05 · Manifesto",
      title: "essential. functional. desirable.",
      body: "Gereksiz gürültü olmadan; malzemeye, kalıba ve tenle temas eden detaylara odaklanan yeni bir erkek iç giyim dili.",
    },
    sound: {
      enable: "Sessiz kalp sesini aç",
      disable: "Kalp sesini kapat",
      on: "pıt pıt açık",
      off: "pıt pıt kapalı",
    },
    footer: ["İstanbul · Türkiye", "İlk koleksiyon hazırlanıyor"],
  },
  en: {
    languageName: "Türkçe",
    languageCode: "TR",
    nav: ["Collections", "Fabric index", "Fit Lab", "Manifesto"],
    hero: {
      eyebrow: "Men’s underwear · Istanbul",
      title: "Style starts within.",
      body: "The first layer. The most personal one. Quiet, confident and designed for real life.",
      primary: "Explore the first layer",
      secondary: "Enter Fit Lab",
      status: "The first collection is in development",
      statusNote: "Sales are not open yet.",
    },
    collection: {
      kicker: "01 · Collection worlds",
      title: "One essence. Different rhythms.",
      body: "Each line has its own feeling, purpose and second line. The first production edit will be confirmed after sample and fit testing.",
    },
    fabric: {
      kicker: "02 · Core Fabric Index",
      title: "Make the feeling measurable.",
      body: "Softness, stretch and breathability scores will be updated with real data from sample testing.",
      labels: ["Softness", "Stretch", "Breathability"],
      draft: "Awaiting sample data",
    },
    fit: {
      kicker: "03 · Fit Lab",
      title: "Choose a stance, not a size.",
      body: "The first release will match measurements and wearing preference to the product’s real pattern. Photo try-on comes later, with explicit consent and secure deletion.",
    },
    second: {
      kicker: "04 · Second Line System",
      title: "It says something else up close.",
      body: "The top line is always core. The second line reveals a collection, a mood or a small message only when it needs to.",
      reveal: "show the second line",
      hide: "hide the second line",
      value: "moon",
    },
    story: {
      kicker: "05 · Manifesto",
      title: "essential. functional. desirable.",
      body: "A new language for men’s underwear, focused on material, fit and the details that touch skin — without unnecessary noise.",
    },
    sound: {
      enable: "Turn on the quiet heartbeat",
      disable: "Turn off the heartbeat",
      on: "heartbeat on",
      off: "heartbeat off",
    },
    footer: ["Istanbul · Türkiye", "First collection in development"],
  },
} as const;

const worlds = {
  tr: [
    ["01", "core", "Ana koleksiyon", "bone"],
    ["02", "drop", "Genç · dinamik · erişilebilir", "acid"],
    ["03", "move", "Teknik · hafif · hareketli", "cobalt"],
    ["04", "moon", "Cesur · tensel · sinematik", "crimson"],
    ["05", "rare", "Seçkin · düşük adet · zamansız", "gold"],
  ],
  en: [
    ["01", "core", "Essential · refined · everyday", "bone"],
    ["02", "drop", "Young · dynamic · accessible", "acid"],
    ["03", "move", "Technical · light · in motion", "cobalt"],
    ["04", "moon", "Bold · sensual · cinematic", "crimson"],
    ["05", "rare", "Select · low volume · timeless", "gold"],
  ],
} as const;

const fabrics = {
  tr: [
    ["Modal cotton", "Ten üzerinde hafif, yumuşak ve günlük.", 88, 72, 82],
    ["Performance mesh", "Hava akışı ve hareket için teknik doku.", 64, 91, 96],
    ["Second skin", "Pürüzsüz yüzey, kontrollü esneme.", 94, 86, 78],
  ],
  en: [
    ["Modal cotton", "Light, soft and made for every day.", 88, 72, 82],
    ["Performance mesh", "Technical texture for airflow and movement.", 64, 91, 96],
    ["Second skin", "Smooth surface with controlled stretch.", 94, 86, 78],
  ],
} as const;

type Locale = keyof typeof copy;

export function LandingExperience() {
  const [locale, setLocale] = useState<Locale>("tr");
  const [activeWorld, setActiveWorld] = useState(0);
  const [secondLineOpen, setSecondLineOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const text = copy[locale];
  const selectedWorld = worlds[locale][activeWorld];

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <main className="site-shell">
      <div className="grain" aria-hidden="true" />
      <header className="site-header">
        <a className="brand-lockup" href="#top" aria-label="core, home">
          <span className="brand-word">core</span>
          <span>underwear</span>
        </a>
        <nav className="primary-nav" aria-label="Primary">
          {text.nav.map((item, index) => (
            <a href={["#collections", "#fabric", "#fit-lab", "#manifesto"][index]} key={item}>
              {item}
            </a>
          ))}
        </nav>
        <div className="header-controls">
          <button
            type="button"
            className="language-control"
            aria-label={`${text.languageName} diline geç`}
            onClick={() => setLocale(locale === "tr" ? "en" : "tr")}
          >
            {text.languageCode}
          </button>
          <HeartbeatControl labels={text.sound} />
        </div>
      </header>

      <section className="hero" id="top">
        <div className="hero-orbit" aria-hidden="true" />
        <div className="hero-topline">
          <span>{text.hero.eyebrow}</span>
          <span>27—07—26</span>
        </div>
        <motion.div
          className="hero-brand"
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <p>core underwear</p>
          <h1>core</h1>
        </motion.div>
        <motion.div
          className="hero-message"
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.7, delay: reduceMotion ? 0 : 0.16 }}
        >
          <p className="hero-proposition">{text.hero.title}</p>
          <p className="hero-body">{text.hero.body}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#collections">{text.hero.primary}<span>↘</span></a>
            <a className="button button-ghost" href="#fit-lab">{text.hero.secondary}</a>
          </div>
        </motion.div>
        <div className="launch-status">
          <span className="pulse-dot" aria-hidden="true" />
          <strong>{text.hero.status}</strong>
          <span>{text.hero.statusNote}</span>
        </div>
      </section>

      <section className="editorial-section collections-section" id="collections">
        <SectionHeading kicker={text.collection.kicker} title={text.collection.title} body={text.collection.body} />
        <div className="collection-stage">
          <div className={`collection-visual tone-${selectedWorld[3]}`} aria-hidden="true">
            <span className="collection-ghost">{selectedWorld[1]}</span>
            <div className="waistband"><strong>core</strong><span>{selectedWorld[1]}</span></div>
            <div className="garment-silhouette" />
          </div>
          <div className="collection-selector">
            {worlds[locale].map((world, index) => (
              <button type="button" className={index === activeWorld ? "is-active" : ""} onClick={() => setActiveWorld(index)} aria-pressed={index === activeWorld} key={world[1]}>
                <span>{world[0]}</span><strong>core / {world[1]}</strong><small>{world[2]}</small>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="editorial-section fabric-section" id="fabric">
        <SectionHeading kicker={text.fabric.kicker} title={text.fabric.title} body={text.fabric.body} inverse />
        <div className="fabric-grid">
          {fabrics[locale].map((fabric, index) => (
            <article className="fabric-card" key={fabric[0]}>
              <div className={`fabric-swatch fabric-${index + 1}`} aria-hidden="true" />
              <div className="fabric-card-heading">
                <div><p>F0{index + 1}</p><h3>{fabric[0]}</h3></div>
                <span>{text.fabric.draft}</span>
              </div>
              <p className="fabric-description">{fabric[1]}</p>
              <dl className="fabric-scores">
                {text.fabric.labels.map((label, scoreIndex) => {
                  const score = Number(fabric[scoreIndex + 2]);
                  return <div key={label}><dt>{label}</dt><dd><span style={{ width: `${score}%` }} /><b>{score}</b></dd></div>;
                })}
              </dl>
            </article>
          ))}
        </div>
      </section>

      <section className="editorial-section fit-section" id="fit-lab">
        <SectionHeading kicker={text.fit.kicker} title={text.fit.title} body={text.fit.body} />
        <FitFinder locale={locale} />
      </section>

      <section className="second-line-section">
        <div className="second-line-copy">
          <p className="section-kicker">{text.second.kicker}</p>
          <h2>{text.second.title}</h2>
          <p>{text.second.body}</p>
        </div>
        <button type="button" className={`second-line-trigger${secondLineOpen ? " is-open" : ""}`} aria-expanded={secondLineOpen} aria-label={secondLineOpen ? text.second.hide : text.second.reveal} onClick={() => setSecondLineOpen((value) => !value)}>
          <span className="second-line-top">core</span>
          <AnimatePresence initial={false}>
            {secondLineOpen ? <motion.span className="second-line-bottom" initial={reduceMotion ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>{text.second.value}</motion.span> : null}
          </AnimatePresence>
          <span className="second-line-action">{secondLineOpen ? "−" : "+"}</span>
        </button>
      </section>

      <section className="manifesto-section" id="manifesto">
        <p className="section-kicker">{text.story.kicker}</p>
        <p className="manifesto-statement">{text.story.title}</p>
        <div className="manifesto-footer"><p>{text.story.body}</p><strong>an understatement.</strong></div>
      </section>

      <footer className="site-footer">
        <a className="brand-lockup" href="#top"><span className="brand-word">core</span><span>underwear</span></a>
        <div><p>{text.footer[0]}</p><p>{text.footer[1]}</p></div>
        <p>core konfection · 2026</p>
      </footer>
    </main>
  );
}

function SectionHeading({ kicker, title, body, inverse = false }: { kicker: string; title: string; body: string; inverse?: boolean }) {
  return <div className={`section-heading${inverse ? " inverse" : ""}`}><p className="section-kicker">{kicker}</p><h2>{title}</h2><p>{body}</p></div>;
}
