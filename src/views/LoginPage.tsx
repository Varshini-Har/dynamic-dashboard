import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const schema = z.object({
  email: z.string().min(1).email(),
  password: z.string().min(1),
})

type FormValues = z.infer<typeof schema>

export function LoginPage() {
  const { t } = useTranslation()
  const { signIn } = useAuth()
  const nav = useNavigate()
  const loc = useLocation()
  const [error, setError] = useState<string | null>(null)

  const redirectTo = useMemo(() => {
    const s = loc.state as { from?: { pathname?: string } } | null
    return s?.from?.pathname ?? '/dashboard'
  }, [loc.state])

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  return (
    <div className="auth">
      <div className="card auth__card">
        <h1 className="h1">{t('auth.signIn')}</h1>
        <p className="muted">{t('auth.demoHint')}</p>

        <form
          onSubmit={handleSubmit(async (values) => {
            setError(null)
            const u = await signIn(values.email, values.password)
            if (!u) {
              setError(t('auth.invalid'))
              return
            }
            nav(redirectTo, { replace: true })
          })}
        >
          <div className="field">
            <label className="label">{t('auth.email')}</label>
            <input className="input" {...register('email')} />
            {errors.email ? (
              <div className="field__error">{t('validation.required')}</div>
            ) : null}
          </div>

          <div className="field">
            <label className="label">{t('auth.password')}</label>
            <input className="input" type="password" {...register('password')} />
            {errors.password ? (
              <div className="field__error">{t('validation.required')}</div>
            ) : null}
          </div>

          {error ? <div className="alert alert--danger">{error}</div> : null}

          <button className="btn btn--primary" disabled={isSubmitting} type="submit">
            {t('common.submit')}
          </button>
        </form>
      </div>
    </div>
  )
}

