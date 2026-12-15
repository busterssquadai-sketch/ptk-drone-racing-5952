import localFont from "next/font/local";

/**
 * Локальные шрифты через next/font/local.
 *
 * Файлы взяты из @fontsource-variable (Inter, Unbounded, JetBrains Mono) и
 * разложены на два сабсета — кириллица и латиница — с корректным
 * `unicode-range`, чтобы браузер не скачивал лишнее. next/font добавляет
 * метрики фолбэка (без сдвига макета при подмене), `font-display: swap`
 * и самостоятельный хостинг без внешних запросов.
 *
 * Preload включён для всех пар: Inter — основной текст и LCP-абзац, Unbounded —
 * H1/заголовки над сгибом, JetBrains — технические подписи. Без preload
 * заголовочный шрифт успевал подключиться после первой отрисовки и сдвигал
 * контент (CLS 0.16–0.21 на /wiki, /contact, /privacy, /media).
 */

export const interLatin = localFont({
  src: [{ path: "../fonts/inter-latin-wght-normal.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-inter-latin",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const interCyrillic = localFont({
  src: [{ path: "../fonts/inter-cyrillic-wght-normal.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-inter-cyrillic",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
});

export const unboundedLatin = localFont({
  src: [{ path: "../fonts/unbounded-latin-wght-normal.woff2", weight: "200 900", style: "normal" }],
  variable: "--font-unbounded-latin",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const unboundedCyrillic = localFont({
  src: [{ path: "../fonts/unbounded-cyrillic-wght-normal.woff2", weight: "200 900", style: "normal" }],
  variable: "--font-unbounded-cyrillic",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
});

export const jetbrainsLatin = localFont({
  src: [{ path: "../fonts/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-jetbrains-latin",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD" }],
});

export const jetbrainsCyrillic = localFont({
  src: [{ path: "../fonts/jetbrains-mono-cyrillic-wght-normal.woff2", weight: "100 800", style: "normal" }],
  variable: "--font-jetbrains-cyrillic",
  display: "swap",
  preload: true,
  adjustFontFallback: "Arial",
  declarations: [{ prop: "unicode-range", value: "U+0301, U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116" }],
});

/** Классы со всеми CSS-переменными шрифтов — вешаются на <html> */
export const fontVariables = [
  interLatin.variable,
  interCyrillic.variable,
  unboundedLatin.variable,
  unboundedCyrillic.variable,
  jetbrainsLatin.variable,
  jetbrainsCyrillic.variable,
].join(" ");
