import { useI18n } from '../../../i18n/useI18n'
import { Button } from '../Button/Button'

export function BackButton({ onClick }: { onClick: () => void }) {
  const { header } = useI18n().dictionary
  return (
    <Button tone="ghost" icon="arrowLeft" onClick={onClick}>
      {header.back}
    </Button>
  )
}
