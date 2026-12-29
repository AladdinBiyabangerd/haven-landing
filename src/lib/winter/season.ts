export function inSeason(date: Date) {
  return (date.getMonth() === 11 && date.getDate() >= 20) || (date.getMonth() === 0 && date.getDate() <= 10)
}
