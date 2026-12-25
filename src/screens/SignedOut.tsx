import { useEffect, useRef, useState, type ComponentProps, type ReactNode, type SubmitEvent } from 'react'
import {
  cancelCode,
  confirmCode,
  requestReset,
  resendCode,
  resolveDifferentAccount,
  signIn,
  signUp,
  type AuthProblem,
  type AuthResult,
} from '../sync/auth'
import { useAccount } from '../sync/useAccount'
import { primaryButton, secondaryButton, textButton } from '../ui/styles'

type Step = 'sign-in' | 'create' | 'forgot'

const MESSAGES: Record<AuthProblem, string> = {
  'wrong-credentials': 'That email and password don’t match an account.',
  'wrong-code': 'That code is wrong or has expired. Check it, or send a new one.',
  'weak-password': 'That password is too easy to guess. Try a longer one.',
  'bad-email': 'That email address can’t be used. Check it for typos.',
  'email-taken': 'That email already has an account. Sign in, or reset the password if you’ve forgotten it.',
  'sign-ups-off': 'New accounts are turned off right now. The app still works without one.',
  'no-email': 'This app can’t send emails yet, so it can’t send a code.',
  'slow-down': 'Too many tries. Wait a minute, then try again.',
  unreachable: 'Couldn’t reach the server. Your lifts are safe on this phone, so try again later.',
  refused: 'The server refused that. Your lifts are safe on this phone, so try again later.',
}

/** What a form has to say after a tap: something to fix, good news, or nothing because the step changed. */
interface Answer {
  problem?: string
  sent?: string
}

const answerFor = (result: AuthResult): Answer =>
  result === 'signed-in' || result === 'different-account' || result === 'code-sent' ? {} : { problem: MESSAGES[result] }

const EMAIL = /^\S+@\S+\.\S+$/
const passwordProblem = (password: string) =>
  password.length < 8 || password.length > 72 ? 'Use a password of 8 to 72 characters.' : null

function read(form: HTMLFormElement, name: string) {
  const value = new FormData(form).get(name)
  return typeof value === 'string' ? value : ''
}

/** Everything between "no account on this phone" and "signed in". */
export function SignedOut() {
  const { hadAccount, pendingCode } = useAccount()
  const [chosenStep, setStep] = useState<Step | null>(null)
  const step = chosenStep ?? (hadAccount ? 'sign-in' : 'create')
  const [differentAccount, setDifferentAccount] = useState(false)
  // Kept only in memory, so a new account asks for its password once. After a restart it is asked again.
  const [password, setPassword] = useState('')

  function settle(result: AuthResult) {
    if (result === 'different-account') setDifferentAccount(true)
    if (result === 'signed-in' || result === 'different-account') {
      setPassword('')
      setStep('sign-in')
    }
    return answerFor(result)
  }

  if (differentAccount) {
    const answer = (copy: boolean) => {
      setDifferentAccount(false)
      resolveDifferentAccount(copy).catch(() => undefined)
    }
    return (
      <section role="alert">
        <p className="font-semibold">This phone’s lifts came from another account</p>
        <p className="mt-0.5 mb-3 text-muted">Copy them into the account you just signed in to?</p>
        <div className="grid gap-3">
          <button type="button" className={secondaryButton} onClick={() => answer(true)}>
            Copy lifts and sign in
          </button>
          <button type="button" className={secondaryButton} onClick={() => answer(false)}>
            Cancel
          </button>
        </div>
      </section>
    )
  }

  if (pendingCode) {
    const reset = pendingCode.purpose === 'reset'
    const needsPassword = reset || password === ''
    return (
      <AuthForm
        key="code"
        title="Enter your code"
        intro={`We emailed a code to ${pendingCode.email}. It can take a minute, and it may be in spam.`}
        action={reset ? 'Change password' : 'Create account'}
        onSubmit={async (form) => {
          const code = read(form, 'code').replace(/\D/g, '')
          const chosen = needsPassword ? read(form, 'password') : password
          if (code.length < 6) return { problem: 'Enter the code from the email.' }
          const problem = passwordProblem(chosen)
          if (problem) return { problem }
          const result = await confirmCode(pendingCode, code, chosen)
          // Ask again if the server turned down the password chosen a step ago.
          if (result === 'weak-password') setPassword('')
          return settle(result)
        }}
        links={[
          {
            label: 'Send a new code',
            onClick: async () => {
              const result = await resendCode(pendingCode)
              return result === 'code-sent' ? { sent: `New code sent to ${pendingCode.email}.` } : answerFor(result)
            },
          },
          {
            label: 'Use a different email',
            onClick: async () => {
              setPassword('')
              setStep(reset ? 'forgot' : 'create')
              await cancelCode()
              return {}
            },
          },
        ]}
      >
        <Field label="Code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={12} />
        {needsPassword && (
          <Field
            label={reset ? 'New password' : 'Password'}
            hint="At least 8 characters"
            name="password"
            type="password"
            autoComplete="new-password"
          />
        )}
      </AuthForm>
    )
  }

  const goTo = (next: Step) => {
    setStep(next)
    return {}
  }
  const email = <Field label="Email" name="email" type="email" autoComplete="username" autoCapitalize="none" />

  if (step === 'create') {
    return (
      <AuthForm
        key="create"
        title="Create account"
        intro="Backs up your lifts and shows them on your other devices. Lifts already on this phone come with you."
        action="Continue"
        onSubmit={async (form) => {
          const address = read(form, 'email').trim()
          const chosen = read(form, 'password')
          if (!EMAIL.test(address)) return { problem: 'Enter your email address.' }
          const problem = passwordProblem(chosen)
          if (problem) return { problem }
          setPassword(chosen)
          const result = await signUp(address, chosen)
          return settle(result)
        }}
        links={[{ label: 'I already have an account', onClick: () => goTo('sign-in') }]}
      >
        {email}
        <Field
          label="Password"
          hint="At least 8 characters"
          name="password"
          type="password"
          autoComplete="new-password"
        />
      </AuthForm>
    )
  }

  if (step === 'forgot') {
    return (
      <AuthForm
        key="forgot"
        title="Reset password"
        intro="We’ll email you a code to choose a new one."
        action="Email me a code"
        onSubmit={async (form) => {
          const address = read(form, 'email').trim()
          if (!EMAIL.test(address)) return { problem: 'Enter your email address.' }
          setPassword('')
          return answerFor(await requestReset(address))
        }}
        links={[{ label: 'Back to sign in', onClick: () => goTo('sign-in') }]}
      >
        {email}
      </AuthForm>
    )
  }

  return (
    <AuthForm
      key="sign-in"
      title="Sign in"
      intro="Lifts are saved on this phone. An account backs them up and shows them on your other devices."
      action="Sign in"
      onSubmit={async (form) => {
        const address = read(form, 'email').trim()
        const typed = read(form, 'password')
        if (!address || !typed) return { problem: 'Enter your email and password.' }
        setPassword(typed)
        const result = await signIn(address, typed)
        return settle(result)
      }}
      links={[
        { label: 'Create account', onClick: () => goTo('create') },
        { label: 'Forgot password', onClick: () => goTo('forgot') },
      ]}
    >
      {email}
      <Field label="Password" name="password" type="password" autoComplete="current-password" />
    </AuthForm>
  )
}

interface AuthFormProps {
  title: string
  intro: string
  action: string
  children: ReactNode
  onSubmit: (form: HTMLFormElement) => Promise<Answer>
  links: { label: string; onClick: () => Answer | Promise<Answer> }[]
}

function AuthForm({ title, intro, action, children, onSubmit, links }: AuthFormProps) {
  const [answer, setAnswer] = useState<Answer>({})
  const [busy, setBusy] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)

  // Moving between steps replaces the form, so take focus along. Not on first show: the sheet has it.
  useEffect(() => {
    if (document.activeElement === document.body) heading.current?.focus()
  }, [])

  async function run(work: () => Answer | Promise<Answer>) {
    setAnswer({})
    setBusy(true)
    setAnswer(await work())
    setBusy(false)
  }

  return (
    <form
      noValidate
      onSubmit={(event: SubmitEvent<HTMLFormElement>) => {
        event.preventDefault()
        const form = event.currentTarget
        void run(() => onSubmit(form))
      }}
    >
      <h3 ref={heading} tabIndex={-1} className="text-3xl font-extrabold tracking-tight">
        {title}
      </h3>
      <p className="mt-0.5 mb-4 wrap-break-word text-muted">{intro}</p>
      <div className="grid gap-4">{children}</div>
      <p role="alert" className="font-medium text-danger not-empty:mt-3">
        {answer.problem}
      </p>
      <p role="status" className="font-medium not-empty:mt-3">
        {answer.sent}
      </p>
      <button
        type="submit"
        disabled={busy}
        className={`mt-5 w-full ${primaryButton}`}
      >
        {busy ? 'One moment…' : action}
      </button>
      <div className="mt-4 flex flex-wrap gap-2">
        {links.map(({ label, onClick }) => (
          <button
            key={label}
            type="button"
            disabled={busy}
            onClick={() => void run(onClick)}
            className={textButton}
          >
            {label}
          </button>
        ))}
      </div>
    </form>
  )
}

function Field({ label, hint, ...input }: { label: string; hint?: string } & ComponentProps<'input'>) {
  const hintId = `${input.name ?? ''}-hint`
  return (
    <div>
      <label className="block font-medium">
        {label}
        <input
          {...input}
          aria-describedby={hint && hintId}
          className="mt-1.5 min-h-12 w-full rounded-card border border-field bg-surface px-4 font-normal"
        />
      </label>
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  )
}
