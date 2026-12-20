// Error dengan kode HTTP. Lempar dari controller, errorHandler yang mengubahnya jadi respons.
export class GalatHttp extends Error {
  constructor(kode, pesan) {
    super(pesan);
    this.kode = kode;
  }
}
