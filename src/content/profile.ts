import { TELEGRAM_HANDLE, TELEGRAM_URL } from '../config/site'
import type { Locale } from '../i18n/locales'
import type { Dictionary } from '../i18n/types'

const WHATSAPP_NUMBER = '+996 704 130-802'
const EMAIL = 'lubu.lanfen@gmail.com'
const CV_NAME = 'cv-kharisov'

export const telegramUrl = TELEGRAM_URL

export const cvOf = (locale: Locale) => {
  const file = `${CV_NAME}-${locale}.pdf`
  return { href: `${import.meta.env.BASE_URL}files/${file}`, file }
}

export const contactList = ({ contacts }: Dictionary) => [
  { icon: 'telegram' as const, title: contacts.telegram, value: `t.me/${TELEGRAM_HANDLE}`, href: telegramUrl },
  { icon: 'whatsapp' as const, title: contacts.whatsapp, value: WHATSAPP_NUMBER, href: `https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}` },
  { icon: 'gmail' as const, title: contacts.email, value: EMAIL, href: `mailto:${EMAIL}` },
]
