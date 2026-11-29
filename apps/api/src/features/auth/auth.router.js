import { Router } from "express";
import { FEATURES } from "@gekko/constants";
import { db, FieldValue } from "../../config/firebase.js";
import { env } from "../../config/env.js";
import { AppError } from "../../lib/errors.js";

export const authRouter = Router();

/**
 * GET /api/auth/me
 * Returns the current user's employee profile + feature array.
 * Superuser receives all feature keys so frontend guards match backend bypass.
 */
authRouter.get("/me", async (req, res, next) => {
  try {
    const snap = await db.collection("employees").doc(req.user.uid).get();
    if (!snap.exists)
      throw new AppError(404, "NOT_FOUND", "Employee profile not found");

    const profile = snap.data();
    const isSuperuser = req.user.uid === env.SUPERUSER_UID;
    const features = isSuperuser
      ? Object.values(FEATURES)
      : (profile.features ?? []);

    res.json({ success: true, data: { ...profile, features, isSuperuser } });
  } catch (err) {
    next(err);
  }
});

/**
 * PATCH /api/auth/features
 * Updates the feature array for a given employee UID (superuser only).
 * Body: { uid: string, features: string[] }
 */
authRouter.patch("/features", async (req, res, next) => {
  try {
    const { uid, features } = req.body;
    if (!uid || !Array.isArray(features)) {
      throw new AppError(
        400,
        "INVALID_BODY",
        "uid and features[] are required",
      );
    }
    if (req.user.uid !== env.SUPERUSER_UID) {
      throw new AppError(
        403,
        "FORBIDDEN",
        "Only the superuser can update feature arrays",
      );
    }
    const ref = db.collection("employees").doc(uid);
    await ref.update({ features, updatedAt: FieldValue.serverTimestamp() });
    res.json({ success: true, data: { uid, features } });
  } catch (err) {
    next(err);
  }
});
