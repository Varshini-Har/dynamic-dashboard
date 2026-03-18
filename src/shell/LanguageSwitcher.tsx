import { useTranslation } from 'react-i18next'

const OPTIONS: { id: string; label: string }[] = [
  { id: 'en', label: 'EN' },
  { id: 'es', label: 'ES' },
  { id: 'fr', label: 'FR' },
  { id: 'ta', label: 'TA' },
]

export function LanguageSwitcher() {
  const { i18n } = useTranslation()
  return (
    <select
      className="select"
      value={i18n.language}
      onChange={(e) => void i18n.changeLanguage(e.target.value)}
      aria-label="Language"
    >
      {OPTIONS.map((o) => (
        <option key={o.id} value={o.id}>
          {o.label}
        </option>
      ))}
    </select>
  )
}

