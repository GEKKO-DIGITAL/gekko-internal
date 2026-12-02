import { db } from '../config/firebase.js'
import { upsertAutoEvent } from '../features/calendar/calendar.service.js'

/**
 * Cloud Task job: upserts calendar events for leads with upcoming follow-up dates.
 */
export async function leadFollowupJob(req, res) {
  try {
    const snap = await db
      .collection('leads')
      .where('status', 'not-in', ['won', 'lost'])
      .where('followUpDate', '!=', null)
      .get()

    const results = await Promise.allSettled(
      snap.docs.map((d) => {
        const lead = d.data()
        return upsertAutoEvent(
          'lead_followup',
          d.id,
          'lead',
          lead.followUpDate,
          `Follow up: ${lead.companyName}`
        )
      })
    )

    const errors = results.filter((r) => r.status === 'rejected').map((r) => r.reason?.message)
    res.json({ success: true, data: { processed: snap.size, errors } })
  } catch (err) {
    console.error('[leadFollowupJob]', err)
    res.status(500).json({ success: false, error: { code: 'JOB_FAILED', message: err.message } })
  }
}
