import { ZodError } from 'zod'

export function errorMiddleware(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      success: false,
      error: { code: 'VALIDATION_ERROR', message: err.flatten() },
    })
  }

  const status  = err.statusCode ?? 500
  const code    = err.code ?? 'INTERNAL_ERROR'
  const message = err.message ?? 'Something went wrong'

  if (status === 500) console.error('[ERROR]', err)

  res.status(status).json({ success: false, error: { code, message } })
}
