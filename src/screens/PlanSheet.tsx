import { useRef, useState } from 'react'
import { addPlan, renamePlan, type Plan } from '../data/db'
import { cleanName } from '../domain/exercises'
import { requestSync } from '../sync/sync'
import { NameSheet } from '../ui/NameSheet'
import { secondaryButton } from '../ui/styles'

interface Props {
  plans: Plan[]
  /** null makes a new one. */
  plan: Plan | null
  open: boolean
  onClose: () => void
  onDelete: () => void
}

/** Plan A, Plan B and so on: the first letter not in use. */
function nextName(plans: Plan[]): string {
  const taken = new Set(plans.map(({ name }) => name))
  const names = Array.from({ length: 26 }, (_, index) => `Plan ${String.fromCharCode(65 + index)}`)
  return names.find((name) => !taken.has(name)) ?? ''
}

/** A plan's name. Its workouts are edited on the Plan tab. */
export function PlanSheet({ plans, plan, open, onClose, onDelete }: Props) {
  const [name, setName] = useState(() => plan?.name ?? nextName(plans))
  const [problem, setProblem] = useState<string | null>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const saving = useRef(false)

  function rename(value: string) {
    setName(value)
    setProblem(null)
  }

  async function save() {
    const cleaned = cleanName(name)
    if (cleaned === '') {
      setProblem('Give the plan a name.')
      nameRef.current?.focus()
      return
    }
    if (saving.current) return
    saving.current = true
    try {
      await (plan ? renamePlan(plan.id, cleaned) : addPlan(cleaned))
      onClose()
      void requestSync()
    } catch {
      setProblem('That didn’t save. Try again.')
    } finally {
      saving.current = false
    }
  }

  return (
    <NameSheet
      title={plan ? 'Edit plan' : 'New plan'}
      open={open}
      onClose={onClose}
      onSave={() => void save()}
      name={name}
      onRename={rename}
      nameRef={nameRef}
      problem={problem}
    >
      {plan && (
        <div className="px-4">
          <button type="button" onClick={onDelete} className={`${secondaryButton} text-danger`}>
            Delete plan
          </button>
        </div>
      )}
    </NameSheet>
  )
}
