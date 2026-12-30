// Utsnittet et nytt kart skal dekke. Står for seg selv fordi forsiden trenger
// formatet uten å laste kartbyggeren.

// A-format, stående: høyde/bredde = √2. Kartet passer da rett på et A-ark.
export const PRINT_ASPECT = Math.SQRT2

// `halfKm` er halve BREDDEN. `aspect` (høyde/bredde) strekker bare nord og sør.
export function bboxFromCenter(lat, lon, halfKm, aspect = 1) {
  const dLon = halfKm / (111 * Math.cos(lat * Math.PI / 180))
  const dLat = (halfKm * aspect) / 111
  return {
    south: lat - dLat,
    north: lat + dLat,
    west: lon - dLon,
    east: lon + dLon,
  }
}

// Skjermens høyde/bredde. Taket på 2,2 holder uttrekket av kartdata nede på
// ekstreme skjermer; gulvet på 1 gjør at kartet aldri blir liggende.
export function viewportAspect() {
  if (typeof window === 'undefined') return 1
  const { innerWidth: w, innerHeight: h } = window
  if (!w || !h) return 1
  return Math.max(1, Math.min(2.2, h / w))
}
