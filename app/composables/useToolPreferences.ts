export function useToolPreferences() {
  const favorites = useState<string[]>('favorites', () => [])
  const recent = useState<string[]>('recent', () => [])
  const toggleFavorite = (id: string) => {
    favorites.value = favorites.value.includes(id) ? favorites.value.filter(item => item !== id) : [...favorites.value, id]
  }
  const remember = (id: string) => {
    recent.value = [id, ...recent.value.filter(item => item !== id)].slice(0, 8)
  }
  return { favorites, recent, toggleFavorite, remember }
}
