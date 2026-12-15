/**
 * Серверный рендер JSON-LD (<script type="application/ld+json">).
 * Данные собираются из локальных констант и JSON — экранируем «<»,
 * чтобы исключить преждевременное закрытие тега.
 */
export function JsonLd({ data }: { data: unknown }) {
  const json = Array.isArray(data)
    ? `[${data.map((d) => JSON.stringify(d)).join(",")}]`
    : JSON.stringify(data);
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, "\\u003c") }}
    />
  );
}
