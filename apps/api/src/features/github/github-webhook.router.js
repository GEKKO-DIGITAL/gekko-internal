import { Router } from 'express'
import crypto from 'crypto'
import { env } from '../../config/env.js'
import * as githubService from './github.service.js'

export const githubWebhookRouter = Router()

/**
 * Verifies the X-Hub-Signature-256 header against the raw body.
 */
function verifySignature(req) {
  const sig = req.headers['x-hub-signature-256']
  if (!sig) return false
  const hmac = crypto.createHmac('sha256', env.GITHUB_WEBHOOK_SECRET ?? '')
  hmac.update(JSON.stringify(req.body))
  const digest = `sha256=${hmac.digest('hex')}`
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(digest))
}

githubWebhookRouter.post('/', async (req, res) => {
  if (!verifySignature(req)) {
    return res.status(401).json({ success: false, error: { code: 'INVALID_SIGNATURE' } })
  }

  // Respond immediately — process async (fire-and-forget)
  res.json({ success: true })

  const event = req.headers['x-github-event']
  if (event === 'push') {
    githubService
      .handlePushEvent(req.body)
      .catch((err) => console.error('[Webhook] push error', err))
  }
})
