import { db, FieldValue } from "../../config/firebase.js";
import { AppError } from "../../lib/errors.js";

export async function listIncome() {
  const snap = await db
    .collection("finance")
    .doc("income")
    .collection("items")
    .orderBy("date", "desc")
    .get();
  return snap.docs.map((d) => d.data());
}

export async function addIncome(data, createdBy) {
  const ref = db.collection("finance").doc("income").collection("items").doc();
  const doc = {
    ...data,
    id: ref.id,
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
  };
  await ref.set(doc);
  return doc;
}

export async function listExpenses() {
  const snap = await db
    .collection("finance")
    .doc("expenses")
    .collection("items")
    .orderBy("date", "desc")
    .get();
  return snap.docs.map((d) => d.data());
}

export async function addExpense(data, createdBy) {
  const ref = db
    .collection("finance")
    .doc("expenses")
    .collection("items")
    .doc();
  const doc = {
    ...data,
    id: ref.id,
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
  };
  await ref.set(doc);
  return doc;
}

export async function listInvoices() {
  const snap = await db
    .collection("finance")
    .doc("invoices")
    .collection("items")
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map((d) => d.data());
}

/**
 * Creates an invoice with an auto-incremented invoice number using a Firestore transaction.
 */
export async function createInvoice(data, createdBy) {
  const counterRef = db.collection("counters").doc("invoices");
  const invoicesCol = db
    .collection("finance")
    .doc("invoices")
    .collection("items");

  let invoiceNumber;
  const result = await db.runTransaction(async (t) => {
    const counter = await t.get(counterRef);
    const next = (counter.data()?.count ?? 0) + 1;
    t.set(counterRef, { count: next }, { merge: true });
    return next;
  });

  const now = new Date();
  const yyyymm = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}`;
  invoiceNumber = `INV-${yyyymm}-${String(result).padStart(3, "0")}`;

  const ref = invoicesCol.doc();
  const doc = {
    ...data,
    id: ref.id,
    invoiceNumber,
    status: "draft",
    total: data.lineItems.reduce((s, i) => s + i.amount, 0),
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  };
  await ref.set(doc);
  return doc;
}

export async function updateInvoiceStatus(id, status, updatedBy) {
  const ref = db
    .collection("finance")
    .doc("invoices")
    .collection("items")
    .doc(id);
  await ref.update({
    status,
    updatedBy,
    updatedAt: FieldValue.serverTimestamp(),
  });
  return (await ref.get()).data();
}

export async function getSalaries(uid) {
  const snap = await db
    .collection("finance")
    .doc("salaries")
    .collection(uid)
    .orderBy("monthId", "desc")
    .get();
  return snap.docs.map((d) => d.data());
}

export async function addSalary(uid, data, createdBy) {
  const ref = db
    .collection("finance")
    .doc("salaries")
    .collection(uid)
    .doc(data.monthId);
  const doc = {
    ...data,
    uid,
    createdBy,
    createdAt: FieldValue.serverTimestamp(),
  };
  await ref.set(doc, { merge: true });
  return doc;
}

export async function monthlyReport(month) {
  if (!month)
    throw new AppError(
      400,
      "MISSING_PARAM",
      "month query param is required (YYYY-MM)",
    );

  const [income, expenses] = await Promise.all([
    db
      .collection("finance")
      .doc("income")
      .collection("items")
      .where("date", ">=", `${month}-01`)
      .where("date", "<=", `${month}-31`)
      .get(),
    db
      .collection("finance")
      .doc("expenses")
      .collection("items")
      .where("date", ">=", `${month}-01`)
      .where("date", "<=", `${month}-31`)
      .get(),
  ]);

  const totalIncome = income.docs.reduce((s, d) => s + d.data().amount, 0);
  const totalExpenses = expenses.docs.reduce((s, d) => s + d.data().amount, 0);

  return {
    month,
    totalIncome,
    totalExpenses,
    net: totalIncome - totalExpenses,
  };
}

export async function projectReport(projectId) {
  const [projectSnap, income, expenses] = await Promise.all([
    db.collection("projects").doc(projectId).get(),
    db
      .collection("finance")
      .doc("income")
      .collection("items")
      .where("projectId", "==", projectId)
      .get(),
    db
      .collection("finance")
      .doc("expenses")
      .collection("items")
      .where("projectId", "==", projectId)
      .get(),
  ]);
  const budget = projectSnap.exists
    ? (projectSnap.data()?.budget ?? null)
    : null;
  const totalIncome = income.docs.reduce((s, d) => s + d.data().amount, 0);
  const totalExpenses = expenses.docs.reduce((s, d) => s + d.data().amount, 0);
  return {
    projectId,
    budget,
    totalIncome,
    totalExpenses,
    net: totalIncome - totalExpenses,
  };
}

export async function listRevenueShares() {
  const snap = await db
    .collection("finance")
    .doc("revenueShare")
    .collection("items")
    .get();
  return snap.docs.map((d) => d.data());
}

export async function updateRevenueShare(id, data, updatedBy) {
  const ref = db
    .collection("finance")
    .doc("revenueShare")
    .collection("items")
    .doc(id);
  await ref.update({
    ...data,
    updatedBy,
    updatedAt: FieldValue.serverTimestamp(),
  });
  return (await ref.get()).data();
}
