import express from "express";
import multer from "multer";
import { Request, Response, NextFunction } from "express";
import {
  listKingCandidatesHandler,
  listQueenCandidatesHandler,
  updateCandidateHandler,
  deleteCandidateHandler,
  uploadCandidatePhotoHandler,
  addNewCandidateHandler,
  listCandidatesHandler,
} from "../../controllers/candidate.controller";
const adminCandidateRouter = express.Router();

const photoUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!/^image\/(jpe?g|png|webp)$/i.test(file.mimetype)) {
      return cb(new Error("Only JPEG, PNG, or WebP images are allowed."));
    }
    cb(null, true);
  },
});

const uploadPhoto = photoUpload.single("photo");
function handlePhotoUpload(req: Request, res: Response, next: NextFunction) {
  uploadPhoto(req, res, (err: unknown) => {
    if (err) {
      const message = err instanceof Error ? err.message : "Upload failed.";
      return res.status(400).json({ message });
    }
    console.log("image fine");
    next();
  });
}

// ordering matters
adminCandidateRouter.get("/", listCandidatesHandler);
adminCandidateRouter.post("/", addNewCandidateHandler);
adminCandidateRouter.get("/kingCandidates", listKingCandidatesHandler);
adminCandidateRouter.get("/queenCandidates", listQueenCandidatesHandler);
adminCandidateRouter.patch("/:id", updateCandidateHandler);
adminCandidateRouter.delete("/:id", deleteCandidateHandler);
adminCandidateRouter.post("/:id/photo", handlePhotoUpload, uploadCandidatePhotoHandler);

export default adminCandidateRouter;