/* Korte navne til at skrive manuskripter i hånden. */
export const goer = (hvem, hvad, felter) => ({hvem, goer: hvad, ...felter});
export const gaa = (hvem, til) => goer(hvem, 'gaa', {til});
export const sig = (hvem, replik) => goer(hvem, 'sig', {replik});
