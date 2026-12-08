import { MessageCircle } from 'lucide-react'
import { useContainer } from '../providers/ContainerContext'

export function FloatingHelpButton() {
  const { askQuestion } = useContainer()
  return (
    <div className="floating-help">
      <span className="floating-help__bubble">¿Dudas? Pregunta aquí</span>
      <button
        type="button"
        className="floating-help__button"
        aria-label="¿Dudas? Pregunta por WhatsApp"
        onClick={() => askQuestion.execute()}
      >
        <MessageCircle size={22} />
      </button>
    </div>
  )
}
