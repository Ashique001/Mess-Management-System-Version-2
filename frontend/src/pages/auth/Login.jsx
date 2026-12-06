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

const FORMULAS = [
  { name: 'Meal rate', formula: 'Market cost ÷ number of meals' },
  { name: 'Balance', formula: 'Deposit − meals × meal rate' },
]

function Aside() {
  return (
    <>
      <p className="font-display max-w-md text-4xl leading-[1.1] font-bold tracking-tight text-balance xl:text-5xl">
        Every meal counted, every taka accounted for
      </p>
      <dl className="mt-10 max-w-md space-y-3">
        {FORMULAS.map((item) => (
          <div key={item.name} className="glass rounded-2xl px-5 py-4">
            <dt className="text-sm font-semibold text-glow">{item.name}</dt>
            <dd className="mt-0.5 text-lg text-indigo-50">{item.formula}</dd>
          </div>
        ))}
      </dl>
    </>
  )
}

export default function Login() {
  const { login, expired } = useAuth()
  const form = useForm({ email: '', password: '' })
  const { submit, busy, error } = useSubmit(() => login(form.values))

  return (
    <AuthLayout
      title="Log in"
      subtitle="For mess admins, managers, members and the platform owner."
      aside={<Aside />}
    >
      <form onSubmit={submit} noValidate>
        <FormError>
          {error || (expired && 'Your session has ended. Please log in again.')}
        </FormError>
        <AuthField
          label="Email"
          type="email"
          autoComplete="username"
          autoFocus
          {...form.bind('email')}
        />
        <AuthField
          label="Password"
          type="password"
          autoComplete="current-password"
          {...form.bind('password')}
        />
        <AuthButton disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</AuthButton>
      </form>
      <p className="mt-6 text-center text-sm text-indigo-100/75 [@media(max-height:780px)]:mt-4">
        New mess?{' '}
        <Link to="/register" className={AUTH_LINK}>
          Register it here
        </Link>
      </p>
      <p className="mt-5 border-t border-white/15 pt-4 text-center text-[13px] text-indigo-100/70 [@media(max-height:780px)]:mt-3 [@media(max-height:780px)]:pt-3">
        Forgot your password? Ask your mess admin or the platform owner. Members use the password
        their mess admin shared.
      </p>
      {/* Only in development: the accounts of "npm run demo". */}
      {import.meta.env.DEV && (
        <p className="mt-4 rounded-xl bg-white/10 px-3.5 py-2.5 text-[13px] text-indigo-100/80 [@media(max-height:780px)]:mt-3">
          Demo server: owner@demo.test, admin@demo.test or manager@demo.test with password
          demo-password.
        </p>
      )}
    </AuthLayout>
  )
}
