import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { resources } from './resources'
import { storage } from '../storage/storage'

const STORAGE_KEY = 'halleyx.lang'

const saved = storage.get<string>(STORAGE_KEY)
const initialLang = saved ?? (navigator.language || 'en').split('-')[0]
const supported = Object.keys(resources) as Array<keyof typeof resources>
const lng = supported.includes(initialLang as any) ? (initialLang as keyof typeof resources) : 'en'

void i18n.use(initReactI18next).init({
  resources,
  fallbackLng: 'en',
  lng,
  interpolation: { escapeValue: false },
})

i18n.on('languageChanged', (lng) => storage.set(STORAGE_KEY, lng))

export { i18n }

