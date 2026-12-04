import { Router } from "express";
import { authorize } from "../../middleware/authorize.middleware.js";
import { env } from "../../config/env.js";
import { FEATURES } from "@gekko/constants";
import {
  EmployeeCreateSchema,
  EmployeeUpdateSchema,
  LeaveRequestSchema,
  OnboardingItemToggleSchema,
} from "@gekko/schemas";
import * as employeesService from "./employees.service.js";

export const employeesRouter = Router();

employeesRouter.get(
  "/",
  authorize(FEATURES.EMPLOYEES_VIEW),
  async (req, res, next) => {
    try {
      const { status, department } = req.query;
      const data = await employeesService.listEmployees({ status, department });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

employeesRouter.post(
  "/",
  authorize(FEATURES.EMPLOYEES_CREATE),
  async (req, res, next) => {
    try {
      const body = EmployeeCreateSchema.parse(req.body);
      const data = await employeesService.createEmployee(body, req.user.uid);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

employeesRouter.get(
  "/:uid",
  authorize(FEATURES.EMPLOYEES_VIEW),
  async (req, res, next) => {
    try {
      const data = await employeesService.getEmployee(req.params.uid);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

employeesRouter.patch(
  "/:uid",
  authorize(FEATURES.EMPLOYEES_CREATE),
  async (req, res, next) => {
    try {
      const body = EmployeeUpdateSchema.parse(req.body);
      const data = await employeesService.updateEmployee(
        req.params.uid,
        body,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

employeesRouter.patch(
  "/:uid/approve",
  authorize(FEATURES.EMPLOYEES_APPROVE),
  async (req, res, next) => {
    try {
      const data = await employeesService.approveEmployee(
        req.params.uid,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

employeesRouter.patch(
  "/:uid/deactivate",
  authorize(FEATURES.EMPLOYEES_DEACTIVATE),
  async (req, res, next) => {
    try {
      const data = await employeesService.deactivateEmployee(
        req.params.uid,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

employeesRouter.patch(
  "/:uid/reactivate",
  authorize(FEATURES.EMPLOYEES_DEACTIVATE),
  async (req, res, next) => {
    try {
      const data = await employeesService.reactivateEmployee(
        req.params.uid,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

employeesRouter.patch(
  "/:uid/onboarding",
  authorize(FEATURES.EMPLOYEES_CREATE),
  async (req, res, next) => {
    try {
      const body = OnboardingItemToggleSchema.parse(req.body);
      const data = await employeesService.toggleOnboardingItem(
        req.params.uid,
        body,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

// Leave — any active employee can apply for their own leave (no special feature key required)
employeesRouter.post("/:uid/leave", async (req, res, next) => {
  try {
    const body = LeaveRequestSchema.parse(req.body);
    const data = await employeesService.applyLeave(
      req.params.uid,
      body,
      req.user.uid,
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

employeesRouter.get(
  "/:uid/leave",
  authorize(FEATURES.EMPLOYEES_VIEW),
  async (req, res, next) => {
    try {
      const data = await employeesService.listLeaveRequests(req.params.uid);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

employeesRouter.patch(
  "/:uid/leave/:id/approve",
  authorize(FEATURES.EMPLOYEES_APPROVE),
  async (req, res, next) => {
    try {
      const data = await employeesService.approveLeave(
        req.params.uid,
        req.params.id,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

employeesRouter.patch(
  "/:uid/leave/:id/reject",
  authorize(FEATURES.EMPLOYEES_APPROVE),
  async (req, res, next) => {
    try {
      const data = await employeesService.rejectLeave(
        req.params.uid,
        req.params.id,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

employeesRouter.patch("/:uid/leave/:id/cancel", async (req, res, next) => {
  try {
    const canApprove =
      req.user.uid === env.SUPERUSER_UID ||
      (req.user.features ?? []).includes(FEATURES.EMPLOYEES_APPROVE);
    const data = await employeesService.cancelLeave(
      req.params.uid,
      req.params.id,
      req.user.uid,
      canApprove,
    );
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});
