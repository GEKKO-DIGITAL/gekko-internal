import axios from 'axios'
import { db, FieldValue } from '../../config/firebase.js'
import { env } from '../../config/env.js'

const trello = axios.create({
  baseURL: 'https://api.trello.com/1',
  params: {
    key:   env.TRELLO_API_KEY,
    token: env.TRELLO_TOKEN,
  },
})

/**
 * Syncs Trello board card counts for a project.
 * Read-only: only updates trelloCardTotal, trelloCardsDone, trelloLastSynced.
 * @param {string} projectId
 * @param {string} trelloBoardId
 */
export async function syncBoard(projectId, trelloBoardId) {
  const { data: lists } = await trello.get(`/boards/${trelloBoardId}/lists`, {
    params: { cards: 'open' },
  })

  let total = 0
  let done  = 0

  for (const list of lists) {
    const cards = list.cards ?? []
    total += cards.length
    if (list.name.toLowerCase().includes('done') || list.name.toLowerCase().includes('complete')) {
      done += cards.length
    }
  }

  await db.collection('projects').doc(projectId).update({
    trelloCardTotal:  total,
    trelloCardsDone:  done,
    trelloLastSynced: FieldValue.serverTimestamp(),
    updatedAt:        FieldValue.serverTimestamp(),
  })

  return { projectId, total, done }
}
