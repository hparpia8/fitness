import type { ReactNode, Ref } from 'react'
import { MAX_NAME_LENGTH } from '../domain/exercises'
import { FormRow } from './FormRow'
import { Sheet } from './Sheet'
import { card } from './styles'

interface Props {
  title: string
  open: boolean
  onClose: () => void
  onSave: () => void
  name: string
  onRename: (name: string) => void
  nameRef: Ref<HTMLInputElement>
  problem: string | null
  children: ReactNode
}

/** A sheet for something with a name, such as a plan or a workout. The rest of the form goes under the name. */
export function NameSheet({ title, open, onClose, onSave, name, onRename, nameRef, problem, children }: Props) {
  return (
    <Sheet open={open} onClose={onClose} title={title} action={{ label: 'Save', onClick: onSave }}>
      <div className="px-4 pt-1.5 pb-3">
        <div className={card}>
          <FormRow
            label="Name"
            ref={nameRef}
            type="text"
            name="name"
            autoComplete="off"
            autoCapitalize="words"
            enterKeyHint="done"
            maxLength={MAX_NAME_LENGTH}
            value={name}
            onChange={(event) => onRename(event.target.value)}
            // It starts with a name filled in, so typing replaces it.
            onFocus={(event) => event.currentTarget.select()}
            onKeyDown={(event) => {
              if (event.key === 'Enter') event.currentTarget.blur()
            }}
          />
        </div>
        <p role="alert" className="px-3.5 text-sm font-medium text-danger not-empty:mt-2">
          {problem}
        </p>
      </div>
      {children}
    </Sheet>
  )
}
