import { seo } from '../../../seo.config.ts'
import type { Dictionary } from '../types'

export const ru: Dictionary = {
  meta: { title: seo.title, description: seo.description, snippet: seo.snippet },
  tabs: { cases: 'Кейсы', team: 'Опыт', contacts: 'Контакты' },
  hero: {
    name: 'Харисов Данил',
    role: 'Продуктовый дизайнер, Middle',
    aboutTitle: 'Обо мне',
    about: 'Живу в Бишкеке. Специализируюсь на B2B, B2G, B2E и B2C проектах. Сейчас работаю в финтех-продукте. Опыт 3 года',
    skillsTitle: 'Навыки',
    skills: ['B2E', 'B2G', 'B2B', 'B2C', 'A/B тесты', 'Юзабилити-тестирование', 'Аналитика', 'Метрики', 'Анимации', 'Job Story', 'Интервью', 'Гипотезы'],
  },
  header: { languageLabel: 'Сменить язык', back: 'Назад', cv: 'Скачать CV' },
  projectAction: 'Прочитать о проекте',
  detail: { about: 'О проекте', problem: 'Проблема', result: 'Результат', stack: 'Стек' },
  projects: [
    {
      title: 'Void',
      description: 'Windows-приложение для перевода звонков в реальном времени через Deepgram и LLM, с подсказками ответов',
      details: {
        about: 'Void — окно поверх Meet, Zoom и Discord, скрытое от демонстрации экрана. Оно слушает собеседника и переводит его речь на русский по предложениям, а по горячей клавише предлагает готовый ответ на английском.',
        problem: 'Английский на уровне A2 не даёт свободно участвовать в рабочих созвонах: пока ищешь перевод и набираешь ответ вручную, разговор уходит вперёд. Нужен был переводчик, который работает за кадром и не отвлекает от разговора.',
        metrics: [{ value: '0,7–1,1 с', caption: 'до первого слова перевода' }, { value: '−71,1%', caption: 'времени на подготовку ответа' }, { value: '≈$0,29/час', caption: 'стоимость распознавания речи' }],
        stack: ['Electron', 'TypeScript', 'React', 'Deepgram', 'Claude', 'WebSocket'],
      },
    },
    { title: 'X', description: 'Приложение для переводов фиата и крипты' },
    { title: 'LM', description: 'Мессенджер P2P для блокировок и слабой сети' },
    { title: 'Интеграция с 1С', description: 'Договоры, счета и платежи в одном окне. Модуль сам напоминает о сроках' },
    { title: 'Конструктор сторисов', description: 'Приложение для менеджеров, позволяющая собирать промо без участия разработчиков' },
  ],
  team: [
    { name: 'Нуртдинов Данил', role: 'Fullstack-разработчик и DevOps' },
    { name: 'Денисов Игорь', role: 'Дизайнер и веб-разработчик' },
    { name: 'Харисов Данил', role: 'Продуктовый дизайнер и мобильный разработчик' },
  ],
  contacts: { telegram: 'Telegram', whatsapp: 'WhatsApp', email: 'Почта' },
}
