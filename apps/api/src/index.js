import express from 'express'
import cors    from 'cors'
import { authMiddleware }        from './middleware/auth.middleware.js'
import { errorMiddleware }       from './middleware/error.middleware.js'
import { authRouter }            from './features/auth/auth.router.js'
import { projectsRouter }        from './features/projects/projects.router.js'
import { employeesRouter }       from './features/employees/employees.router.js'
import { leadsRouter }           from './features/leads/leads.router.js'
import { clientsRouter }         from './features/clients/clients.router.js'
import { financeRouter }         from './features/finance/finance.router.js'
import { calendarRouter }        from './features/calendar/calendar.router.js'
import { githubRouter }          from './features/github/github.router.js'
import { notificationsRouter }   from './features/notifications/notifications.router.js'
import { dashboardRouter }       from './features/dashboard/dashboard.router.js'
import { githubWebhookRouter }   from './features/github/github-webhook.router.js'
import { jobsRouter }            from './jobs/jobs.router.js'
import { env } from './config/env.js'

const app = express()

app.use(express.json())
app.use(cors({ origin: env.WEB_URL }))

// Health check — no auth required
app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }))

// Webhooks — verified by HMAC signature, NOT Firebase token
app.use('/webhooks/github', githubWebhookRouter)

// Cloud Tasks job handlers — secured by Cloud Tasks OIDC header
app.use('/jobs', jobsRouter)

// All /api routes require a valid Firebase ID token
app.use('/api', authMiddleware)

// Auth & profile
app.use('/api/auth',          authRouter)

// Feature modules
app.use('/api/projects',      projectsRouter)
app.use('/api/employees',     employeesRouter)
app.use('/api/leads',         leadsRouter)
app.use('/api/clients',       clientsRouter)
app.use('/api/finance',       financeRouter)
app.use('/api/calendar',      calendarRouter)
app.use('/api/github',        githubRouter)
app.use('/api/notifications', notificationsRouter)
app.use('/api/dashboard',     dashboardRouter)

app.use(errorMiddleware)

app.listen(env.PORT, () => {
  console.log(`[API] Running on port ${env.PORT}`)
})

export { app }
