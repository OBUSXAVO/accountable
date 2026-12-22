import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { signIn } from '../auth/session'
import { Button } from '../components/Button'
import { Field } from '../forms/fields'

const schema = z.object({
  email: z.string().trim().min(1, 'Escribe tu email'),
  password: z.string().min(1, 'Escribe tu contraseña'),
})

type Values = z.infer<typeof schema>

export function SignInPage({ expired = false }: { expired?: boolean }) {
  const [message, setMessage] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { email: '', password: '' } })

  const submit = handleSubmit(async ({ email, password }) => {
    setMessage(null)
    setMessage(await signIn(email, password))
  })

  return (
    <main className="sign-in">
      <form className="panel" onSubmit={submit} noValidate>
        <p className="logo">
          <img src="/logo.jpg" alt="" width={30} height={30} />
          Accountable
        </p>
        <h1>Inicia sesión</h1>
        {expired && (
          <p className="muted">
            Tu sesión ha caducado o se cerró en otra pestaña. Entra de nuevo para seguir donde estabas.
          </p>
        )}
        <Field label="Email" error={errors.email?.message}>
          <input type="email" autoComplete="username" {...register('email')} aria-invalid={Boolean(errors.email)} />
        </Field>
        <Field label="Contraseña" error={errors.password?.message}>
          <input
            type="password"
            autoComplete="current-password"
            {...register('password')}
            aria-invalid={Boolean(errors.password)}
          />
        </Field>
        {message && (
          <p className="form-error" role="alert">
            {message}
          </p>
        )}
        <Button type="submit" disabled={isSubmitting}>
          Entrar
        </Button>
      </form>
    </main>
  )
}
