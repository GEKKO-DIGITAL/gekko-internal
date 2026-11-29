import { describe, it, expect, vi, beforeEach } from "vitest";

vi.hoisted(() => {
  process.env.SUPERUSER_UID = "superuser-uid";
});

import { authorize } from "../authorize.middleware.js";

const next = vi.fn();
beforeEach(() => vi.clearAllMocks());

describe("authorize middleware", () => {
  it("calls next() when user has the required feature", () => {
    const req = { user: { uid: "u1", features: ["projects.view"] } };
    authorize("projects.view")(req, {}, next);
    expect(next).toHaveBeenCalledWith();
  });

  it("calls next(AppError 403) when feature is missing", () => {
    const req = { user: { uid: "u1", features: [] } };
    authorize("projects.view")(req, {}, next);
    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 403, code: "FORBIDDEN" }),
    );
  });

  it("calls next() for superuser regardless of features", () => {
    const req = { user: { uid: "superuser-uid", features: [] } };
    authorize("finance.manage")(req, {}, next);
    expect(next).toHaveBeenCalledWith();
  });
});
