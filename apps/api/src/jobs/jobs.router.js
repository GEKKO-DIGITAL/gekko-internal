import { Router } from 'express'
import { trelloSyncJob }    from './trello-sync.job.js'
import { leadFollowupJob }  from './lead-followup.job.js'

export const jobsRouter = Router()

// Cloud Tasks OIDC-authenticated job endpoints
jobsRouter.post('/trello-sync',    trelloSyncJob)
jobsRouter.post('/lead-followup',  leadFollowupJob)
