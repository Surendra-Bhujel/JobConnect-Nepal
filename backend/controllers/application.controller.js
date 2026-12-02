// backend/controllers/application.controller.js
import { ApplicationModel } from "../models/application.model.js";

/**
 * POST /applications
 * Body: { jobId }
 * Seeker applies to a job.
 */
export const apply = async (req, res) => {
  try {
    const { jobId } = req.body;
    const seekerId = req.user?.id; // set by your auth middleware

    if (!seekerId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (!jobId) {
      return res.status(400).json({ message: "jobId is required" });
    }

    const existing = await ApplicationModel.findOne(jobId, seekerId);
    if (existing) {
      return res.status(409).json({ message: "You have already applied to this job" });
    }

    const application = await ApplicationModel.create({
      jobId,
      seekerId,
      status: "PENDING",
    });

    return res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (err) {
    console.error("apply error:", err);
    return res.status(500).json({ message: "Failed to submit application" });
  }
};

/**
 * GET /applications/me
 * Returns all applications for the logged-in seeker.
 */
export const myApplications = async (req, res) => {
  try {
    const seekerId = req.user?.id;
    if (!seekerId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const applications = await ApplicationModel.findBySeeker(seekerId);
    return res.status(200).json({ applications });
  } catch (err) {
    console.error("myApplications error:", err);
    return res.status(500).json({ message: "Failed to fetch applications" });
  }
};

/**
 * GET /applications/check/:jobId
 * Tells the frontend whether the seeker has applied to this job.
 */
export const checkApplied = async (req, res) => {
  try {
    const seekerId = req.user?.id;
    const { jobId } = req.params;

    if (!seekerId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (!jobId) {
      return res.status(400).json({ message: "jobId is required" });
    }

    const existing = await ApplicationModel.findOne(jobId, seekerId);
    return res.status(200).json({ applied: Boolean(existing) });
  } catch (err) {
    console.error("checkApplied error:", err);
    return res.status(500).json({ message: "Failed to check application status" });
  }
};

/**
 * GET /applications/job/:jobId
 * Employer lists all applications for one of their jobs.
 */
export const listForJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    if (!jobId) {
      return res.status(400).json({ message: "jobId is required" });
    }

    const applications = await ApplicationModel.findByJob(jobId);
    return res.status(200).json({ applications });
  } catch (err) {
    console.error("listForJob error:", err);
    return res.status(500).json({ message: "Failed to fetch applications for job" });
  }
};

/**
 * PATCH /applications/:id/status
 * Body: { status }
 * Employer updates an application's status.
 */
export const updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowed = ["PENDING", "REVIEWED", "SHORTLISTED", "ACCEPTED", "REJECTED"];
    if (!status || !allowed.includes(status)) {
      return res.status(400).json({
        message: `status must be one of: ${allowed.join(", ")}`,
      });
    }

    const existing = await ApplicationModel.findById(id);
    if (!existing) {
      return res.status(404).json({ message: "Application not found" });
    }

    const updated = await ApplicationModel.updateStatus(id, status);
    return res.status(200).json({
      message: "Application status updated",
      application: updated,
    });
  } catch (err) {
    console.error("updateStatus error:", err);
    return res.status(500).json({ message: "Failed to update application status" });
  }
};