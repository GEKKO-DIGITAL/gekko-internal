import { db } from '../config/firebase.js'
import { syncBoard } from '../features/trello/trello.service.js'

/**
 * Cloud Task job: syncs Trello card counts for all active projects with a trelloBoardId.
 */
export async function trelloSyncJob(req, res) {
  try {
    const snap = await db
      .collection('projects')
      .where('status', '==', 'active')
      .where('trelloBoardId', '!=', null)
      .get()

    const results = await Promise.allSettled(
      snap.docs.map((d) => syncBoard(d.id, d.data().trelloBoardId))
    )

    const errors = results.filter((r) => r.status === 'rejected').map((r) => r.reason?.message)
    res.json({ success: true, data: { synced: snap.size, errors } })
  } catch (err) {
    console.error('[trelloSyncJob]', err)
    res.status(500).json({ success: false, error: { code: 'JOB_FAILED', message: err.message } })
  }
}
