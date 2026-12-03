/** "2026-12-24" → "24 de diciembre". Con otro año que el actual, lo agrega: "3 de enero de 2027". */
export function fechaLarga(iso: string) {
  const [a, m, d] = iso.split("-").map(Number);
  const f = new Date(a ?? 2026, (m ?? 1) - 1, d ?? 1);
  const mismoAno = f.getFullYear() === new Date().getFullYear();
  return f.toLocaleDateString("es-UY", { day: "numeric", month: "long", ...(mismoAno ? {} : { year: "numeric" }) });
}

/** "2026-12-24" → "24/12/2026", para listas */
export function fechaCorta(iso: string) {
  const [a, m, d] = iso.split("-");
  return `${d}/${m}/${a}`;
}
