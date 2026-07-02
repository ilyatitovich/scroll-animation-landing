export function highLightWord(str: string, pattern: string): string {
  const regex = new RegExp(`(${pattern})`, 'gi')
  return str.replace(regex, '<em>$1</em>')
}
