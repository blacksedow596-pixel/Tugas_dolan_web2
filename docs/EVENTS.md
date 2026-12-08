# Dokumentasi Event Realtime (Socket.io) — DOLAN

## Daftar Event

| Event | Arah | Isi Data |
|---|---|---|
| `room:join` | HP / SmartBoard → server | `{ kodeRoom, token, asHost? }` |
| `room:player-joined` | server → smartboard | `{ nama, tim }` |
| `game:start` | smartboard → server | `{ sesiId, kodeRoom }` |
| `question:show` | server → semua | `{ nomor, soalId, teks, opsi, durasiDetik }` *(tanpa kunci jawaban)* |
| `answer:submit` | HP → server | `{ soalId, opsi, waktuMs }` |
| `answer:count` | server → smartboard | `{ sudah, total }` |
| `answer:reveal` | smartboard → server | `{ soalId }` |
| `answer:result` | server → HP | `{ benar, poin, kunci, pembahasan }` |
| `leaderboard:update` | server → semua | `[{ nama, poin }]` |
| `sawah:pick` | HP kapten → server | `{ baris, kolom }` |
| `sawah:update` | server → semua | `{ petak, timGiliran }` |
| `question:next` | smartboard → server | `{}` |
| `game:end` | server → semua | `{ juara, skorAkhir }` |

## Aturan Keamanan Wajib
1. **Kunci jawaban tidak pernah dikirim sebelum `answer:reveal`.** Payload `question:show` hanya memuat `id`, `huruf`, dan `teks` opsi.
2. **Poin dihitung sepenuhnya di server.** Klien hanya mengirim pilihan jawaban (`opsi`) dan waktu jawab (`waktuMs`).
