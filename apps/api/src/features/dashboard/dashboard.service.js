import { db } from '../../config/firebase.js'

/**
 * Aggregates key company stats for the dashboard.
 * All Firestore queries run in parallel with Promise.all() — never sequentially.
 * @returns {Promise<object>}
 */
export async function getStats() {
  const now = new Date()
  const monthStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
  const monthEnd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-31`

  const [
    activeProjectsSnap,
    activeEmployeesSnap,
    openLeadsSnap,
    totalClientsSnap,
    pendingProfilesSnap,
    incomeSnap,
    expensesSnap,
  ] = await Promise.all([
    db.collection('projects').where('status', '==', 'active').get(),
    db.collection('employees').where('status', '==', 'active').get(),
    db.collection('leads').where('status', 'not-in', ['won', 'lost']).get(),
    db.collection('clients').where('status', '==', 'active').get(),
    db.collection('employees').where('status', '==', 'pending').get(),
    db
      .collection('finance')
      .doc('income')
      .collection('items')
      .where('date', '>=', monthStart)
      .where('date', '<=', monthEnd)
      .get(),
    db
      .collection('finance')
      .doc('expenses')
      .collection('items')
      .where('date', '>=', monthStart)
      .where('date', '<=', monthEnd)
      .get(),
  ])

  const totalIncome = incomeSnap.docs.reduce((s, d) => s + (d.data().amount ?? 0), 0)
  const totalExpenses = expensesSnap.docs.reduce((s, d) => s + (d.data().amount ?? 0), 0)

  // SDLC stage breakdown
  const stageBreakdown = {}
  activeProjectsSnap.docs.forEach((d) => {
    const stage = d.data().sdlcStage ?? d.data().stage ?? 'unknown'
    stageBreakdown[stage] = (stageBreakdown[stage] ?? 0) + 1
  })

  return {
    activeProjects: activeProjectsSnap.size,
    activeEmployees: activeEmployeesSnap.size,
    openLeads: openLeadsSnap.size,
    totalClients: totalClientsSnap.size,
    pendingApprovals: pendingProfilesSnap.size,
    stageBreakdown,
    currentMonth: {
      income: totalIncome,
      expenses: totalExpenses,
      net: totalIncome - totalExpenses,
    },
  }
}
