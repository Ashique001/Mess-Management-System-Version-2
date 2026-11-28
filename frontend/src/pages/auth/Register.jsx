import { Link } from 'react-router'
import { useAuth } from '../../auth/AuthContext.jsx'
import { FormError } from '../../components/AuthShell.jsx'
import AuthLayout, {
  AUTH_LINK,
  AuthButton,
  AuthField,
} from '../../components/public/AuthLayout.jsx'
import { useForm } from '../../hooks/useForm.js'
import { useSubmit } from '../../hooks/useSubmit.js'
import { PAYMENT_NUMBER } from '../../lib/pricing.js'

const EMPTY = {
  messName: '',
  address: '',
  phone: '',
  name: '',
  email: '',
  password: '',
  repeat: '',
  transactionId: '',
}

const STEPS = [
  { title: 'Register your mess', text: 'You become its admin.' },
  { title: 'Get approved', text: 'The platform owner checks and approves your mess.' },
  { title: 'Start your sheet', text: 'Add members, then record meals, bazar and deposits.' },
]

function Aside() {
  return (
    <>
      <p className="font-display max-w-md text-4xl leading-[1.1] font-bold tracking-tight text-balance xl:text-5xl">
        Your mess, ready in three steps
      </p>
      <ol className="mt-10 max-w-md space-y-3">
        {STEPS.map((step, index) => (
          <li key={step.title} className="glass flex items-center gap-4 rounded-2xl px-5 py-4">
            <span
              className="font-display flex size-9 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-violet-600 font-bold shadow-lg shadow-violet-900/50"
              aria-hidden="true"
            >
              {index + 1}
            </span>
            <div>
              <p className="text-lg font-semibold">{step.title}</p>
              <p className="text-sm text-indigo-100/75">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}

export default function Register() {
  const { register } = useAuth()
  const form = useForm(EMPTY)
  const { submit, busy, error } = useSubmit(async () => {
    const { repeat, ...input } = form.values
    if (input.password !== repeat) throw new Error('The two passwords are not the same.')
    await register(input)
  })

  return (
    <AuthLayout
      title="Register your mess"
      subtitle="You become the admin of the mess and can then add managers."
      aside={<Aside />}
      width="max-w-xl"
    >
      <form onSubmit={submit} noValidate>
        <FormError>{error}</FormError>
        <div className="grid gap-x-4 sm:grid-cols-2">
          <AuthField label="Mess name" maxLength={100} autoFocus {...form.bind('messName')} />
          <AuthField
            label="Mess phone (optional)"
            type="tel"
            maxLength={20}
            {...form.bind('phone')}
          />
          <AuthField
            label="Address (optional)"
            className="sm:col-span-2"
            maxLength={200}
            autoComplete="street-address"
            {...form.bind('address')}
          />
          <AuthField
            label="Your name"
            maxLength={100}
            autoComplete="name"
            {...form.bind('name')}
          />
          <AuthField
            label="Your email"
            type="email"
            autoComplete="username"
            {...form.bind('email')}
          />
          <AuthField
            label="Password (8+ characters)"
            type="password"
            autoComplete="new-password"
            {...form.bind('password')}
          />
          <AuthField
            label="Repeat password"
            type="password"
            autoComplete="new-password"
            {...form.bind('repeat')}
          />
          <AuthField
            label="bKash / Nagad transaction ID"
            maxLength={30}
            autoComplete="off"
            aria-describedby="payment-help"
            {...form.bind('transactionId')}
          />
          <p
            id="payment-help"
            className="mb-4 self-end text-[13px] text-indigo-100/80 [@media(max-height:780px)]:mb-3"
          >
            Send the plan price to bKash / Nagad{' '}
            <strong className="whitespace-nowrap text-glow">{PAYMENT_NUMBER}</strong>. Leave
            empty for the 2-day free trial.
          </p>
        </div>
        <AuthButton disabled={busy}>{busy ? 'Registering…' : 'Register mess'}</AuthButton>
      </form>
      <p className="mt-5 text-center text-sm text-indigo-100/75 [@media(max-height:780px)]:mt-3">
        Already registered?{' '}
        <Link to="/login" className={AUTH_LINK}>
          Log in
        </Link>
      </p>
    </AuthLayout>
  )
}
