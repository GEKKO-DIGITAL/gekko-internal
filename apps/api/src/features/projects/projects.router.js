import { Router } from "express";
import multer from "multer";
import { authorize } from "../../middleware/authorize.middleware.js";
import { AppError } from "../../lib/errors.js";
import { FEATURES } from "@gekko/constants";
import {
  ProjectCreateSchema,
  ProjectUpdateSchema,
  ProjectStageSchema,
  ProjectStatusSchema,
  ProjectCommentCreateSchema,
  ProjectCommentUpdateSchema,
  ProjectChecklistCreateSchema,
  ProjectChecklistUpdateSchema,
} from "@gekko/schemas";
import * as projectsService from "./projects.service.js";
import * as commentsService from "./project-comments.service.js";
import * as attachmentsService from "./project-attachments.service.js";
import * as checklistService from "./project-checklist.service.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: attachmentsService.MAX_ATTACHMENT_BYTES },
});

/**
 * Wraps multer single-file upload so MulterError maps cleanly to AppError(400).
 */
function handleAttachmentUpload(req, res, next) {
  upload.single("file")(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return next(
        new AppError(
          400,
          "FILE_TOO_LARGE",
          "File exceeds the 10 MB maximum size limit",
        ),
      );
    }
    return next(
      new AppError(400, "UPLOAD_ERROR", err.message ?? "File upload failed"),
    );
  });
}

export const projectsRouter = Router();

// ── Core Projects ──────────────────────────────────────────────────────────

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

projectsRouter.patch(
  "/:id/status",
  authorize(FEATURES.PROJECTS_EDIT),
  async (req, res, next) => {
    try {
      const body = ProjectStatusSchema.parse(req.body);
      const data = await projectsService.updateStatus(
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

// ── Discussion Comments ────────────────────────────────────────────────────

projectsRouter.get(
  "/:id/comments",
  authorize(FEATURES.PROJECTS_VIEW),
  async (req, res, next) => {
    try {
      const data = await commentsService.listComments(req.params.id);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.post(
  "/:id/comments",
  authorize(FEATURES.PROJECTS_VIEW),
  async (req, res, next) => {
    try {
      const body = ProjectCommentCreateSchema.parse(req.body);
      const data = await commentsService.createComment(
        req.params.id,
        body,
        req.user.uid,
      );
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.patch(
  "/:id/comments/:commentId",
  authorize(FEATURES.PROJECTS_VIEW),
  async (req, res, next) => {
    try {
      const body = ProjectCommentUpdateSchema.parse(req.body);
      const data = await commentsService.updateComment(
        req.params.id,
        req.params.commentId,
        body,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.delete(
  "/:id/comments/:commentId",
  authorize(FEATURES.PROJECTS_VIEW),
  async (req, res, next) => {
    try {
      await commentsService.deleteComment(
        req.params.id,
        req.params.commentId,
        req.user.uid,
      );
      res.json({ success: true, data: null });
    } catch (err) {
      next(err);
    }
  },
);

// ── File Attachments ───────────────────────────────────────────────────────

projectsRouter.get(
  "/:id/attachments",
  authorize(FEATURES.PROJECTS_VIEW),
  async (req, res, next) => {
    try {
      const data = await attachmentsService.listAttachments(req.params.id);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.post(
  "/:id/attachments",
  authorize(FEATURES.PROJECTS_VIEW),
  handleAttachmentUpload,
  async (req, res, next) => {
    try {
      const data = await attachmentsService.uploadAttachment(
        req.params.id,
        req.file,
        req.user.uid,
      );
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.get(
  "/:id/attachments/:attachmentId",
  authorize(FEATURES.PROJECTS_VIEW),
  async (req, res, next) => {
    try {
      const data = await attachmentsService.getAttachmentDownloadUrl(
        req.params.id,
        req.params.attachmentId,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.delete(
  "/:id/attachments/:attachmentId",
  authorize(FEATURES.PROJECTS_EDIT),
  async (req, res, next) => {
    try {
      await attachmentsService.deleteAttachment(
        req.params.id,
        req.params.attachmentId,
      );
      res.json({ success: true, data: null });
    } catch (err) {
      next(err);
    }
  },
);

// ── Lightweight Milestone Checklist ────────────────────────────────────────

projectsRouter.get(
  "/:id/checklist",
  authorize(FEATURES.PROJECTS_VIEW),
  async (req, res, next) => {
    try {
      const data = await checklistService.listChecklist(req.params.id);
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.post(
  "/:id/checklist",
  authorize(FEATURES.PROJECTS_EDIT),
  async (req, res, next) => {
    try {
      const body = ProjectChecklistCreateSchema.parse(req.body);
      const data = await checklistService.createChecklistItem(
        req.params.id,
        body,
        req.user.uid,
      );
      res.status(201).json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.patch(
  "/:id/checklist/:itemId",
  authorize(FEATURES.PROJECTS_EDIT),
  async (req, res, next) => {
    try {
      const body = ProjectChecklistUpdateSchema.parse(req.body);
      const data = await checklistService.updateChecklistItem(
        req.params.id,
        req.params.itemId,
        body,
        req.user.uid,
      );
      res.json({ success: true, data });
    } catch (err) {
      next(err);
    }
  },
);

projectsRouter.delete(
  "/:id/checklist/:itemId",
  authorize(FEATURES.PROJECTS_EDIT),
  async (req, res, next) => {
    try {
      await checklistService.deleteChecklistItem(
        req.params.id,
        req.params.itemId,
      );
      res.json({ success: true, data: null });
    } catch (err) {
      next(err);
    }
  },
);
