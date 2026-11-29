import { Router } from "express";
import { authorize } from "../../middleware/authorize.middleware.js";
import { FEATURES } from "@gekko/constants";
import {
  ProjectCreateSchema,
  ProjectUpdateSchema,
  ProjectStageSchema,
} from "@gekko/schemas";
import * as projectsService from "./projects.service.js";

export const projectsRouter = Router();

projectsRouter.get(
  "/",
  authorize(FEATURES.PROJECTS_VIEW),
  async (req, res, next) => {
    try {
      const { status, sdlcStage, clientId, memberId } = req.query;
      const data = await projectsService.listProjects({
        status,
        sdlcStage,
        clientId,
        memberId,
      });
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.post(
  "/",
  authorize(FEATURES.PROJECTS_CREATE),
  async (req, res, next) => {
    try {
      const body = ProjectCreateSchema.parse(req.body);
      const data = await projectsService.createProject(body, req.user.uid);
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.get(
  "/:id",
  authorize(FEATURES.PROJECTS_VIEW),
  async (req, res, next) => {
    try {
      const data = await projectsService.getProject(req.params.id);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.patch(
  "/:id",
  authorize(FEATURES.PROJECTS_EDIT),
  async (req, res, next) => {
    try {
      const body = ProjectUpdateSchema.parse(req.body);
      const data = await projectsService.updateProject(
        req.params.id,
        body,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.patch(
  "/:id/stage",
  authorize(FEATURES.PROJECTS_EDIT),
  async (req, res, next) => {
    try {
      const body = ProjectStageSchema.parse(req.body);
      const data = await projectsService.updateStage(
        req.params.id,
        body,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.get(
  "/:id/history",
  authorize(FEATURES.PROJECTS_VIEW),
  async (req, res, next) => {
    try {
      const data = await projectsService.getHistory(req.params.id);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);
