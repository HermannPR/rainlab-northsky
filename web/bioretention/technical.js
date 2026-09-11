// SI units throughout; geometric values are not verified usable storage.
export function geometry(v, layers, g) {
  const innerLength = v.length - 2 * g.wall;
  const innerWidth = v.width - 2 * g.wall;
  const chamberArea = innerLength * innerWidth;
  const drainRun = v.length - g.service_width / 2 - g.underdrain_end_margin;
  return {
    footprint: v.length * v.width,
    innerLength, innerWidth,
    grossChamberLiters: chamberArea * layers.storage_chamber * 1000,
    illustratedWaterLiters: chamberArea * g.water_depth * 1000,
    drainRun,
    drainSlopePercent: 100 * g.underdrain_drop / drainRun,
    pipeID: g.pipe_od - 2 * g.pipe_wall,
    head: layers.structural_base + g.water_depth - g.normal_outlet_z,
  };
}

// Fully submerged, sharp-edged opening discharging freely: EPA SWMM Eq. 6-3.
export function orificeFlow(diameterMeters, headMeters, coefficient = 0.6) {
  if (![diameterMeters, headMeters, coefficient].every(Number.isFinite) || diameterMeters <= 0 || headMeters < diameterMeters / 2 || coefficient <= 0 || coefficient > 1) {
    throw new RangeError('El escenario requiere un orificio sumergido y datos positivos.');
  }
  return coefficient * Math.PI * diameterMeters ** 2 / 4 * Math.sqrt(2 * 9.81 * headMeters);
}
