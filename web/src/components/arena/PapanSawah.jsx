import { warnaTim } from '../../utils/format.js'

// Papan Rebut Sawah 5×5 (identik dengan API DOLAN v2).
// Petak yang sudah direbut diwarnai sesuai tim pemiliknya.
export default function PapanSawah({ petak = [] }) {
  const skorTim = { A: 0, B: 0, C: 0, D: 0 }
  petak.forEach((p) => {
    if (p.timPemilik && skorTim[p.timPemilik] !== undefined) {
      skorTim[p.timPemilik] += Number(p.nilai) || 0
    }
  })

  return (
    <div className="v2a-sawah-wrap">
      <div className="v2a-papan-sawah" role="grid" aria-label="Papan Rebut Sawah 5 kali 5">
        {petak.map((p) => (
          <div
            key={p.id || `${p.baris}-${p.kolom}`}
            className={`v2a-petak ${p.timPemilik ? 'dimiliki' : ''}`}
            role="gridcell"
            title={`Baris ${p.baris}, kolom ${p.kolom}: ${p.nilai} poin${p.timPemilik ? ` (Tim ${p.timPemilik})` : ''}`}
            style={
              p.timPemilik
                ? {
                    background: warnaTim[p.timPemilik],
                    borderColor: warnaTim[p.timPemilik],
                    color: '#fff',
                  }
                : undefined
            }
          >
            <span>{p.nilai}</span>
            {p.timPemilik && <small className="v2a-petak-tim">{p.timPemilik}</small>}
          </div>
        ))}
      </div>

      <div className="v2a-legenda-tim">
        {Object.entries(warnaTim).map(([tim, warna]) => (
          <span key={tim} className="v2a-legenda-item">
            <span className="v2a-chip-tim" style={{ background: warna }}>
              {tim}
            </span>
            <span>
              Tim {tim} <strong>({skorTim[tim]})</strong>
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
