// Poin satu jawaban: 10 bila benar, ditambah bonus kecepatan 0–10.
// Menjawab di detik pertama mendapat hampir 20, menjawab di akhir waktu mendapat 10.
export function hitungPoin(benar, waktuMs, durasiDetik) {
  if (!benar) return 0;
  if (!waktuMs || !durasiDetik) return 10;
  const sisa = Math.max(0, 1 - waktuMs / (durasiDetik * 1000));
  return 10 + Math.round(10 * sisa);
}
