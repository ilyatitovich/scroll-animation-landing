export function mapRangeClamped(
  value: number,
  inputMin: number,
  inputMax: number,
  outputMin: number,
  outputMax: number
): number {
  const progress = (value - inputMin) / (inputMax - inputMin)
  const mapped = outputMin + progress * (outputMax - outputMin)
  return Math.max(outputMin, Math.min(outputMax, mapped))
}
