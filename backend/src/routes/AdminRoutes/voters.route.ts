import express from "express";
import multer from "multer";
import { Request, Response, NextFunction } from "express";
import {
  downloadVoterTemplateHandler,
  importVotersHandler,
  listVotersHandler,
  createVoterHandler,
  updateVoterHandler,
  deleteAllVotersHandler,
  deleteVoterHandler,
} from "../../controllers/AdminController/voters.controller";

const voterRouter = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!/\.(xlsx|xls|csv)$/i.test(file.originalname)) {
      return cb(new Error("Only .xlsx, .xls, or .csv files are allowed"));
    }
    cb(null, true);
  },
});

// Multer errors don't carry a `.status`, so the central error handler would
// return 500. Wrap it to emit a clean 400 instead.
const uploadSingle = upload.single("file");
function handleUpload(req: Request, res: Response, next: NextFunction) {
  uploadSingle(req, res, (err: unknown) => {
    if (err) {
      const message = err instanceof Error ? err.message : "Upload failed.";
      return res.status(400).json({ message });
    }
    next();
  });
}

voterRouter.get("/template", downloadVoterTemplateHandler);
voterRouter.post("/import", handleUpload, importVotersHandler);

voterRouter.get("/", listVotersHandler);
voterRouter.post("/", createVoterHandler);
voterRouter.patch("/:id", updateVoterHandler); 
// voterRouter.delete("/", deleteAllVotersHandler);
voterRouter.delete("/:id", deleteVoterHandler);

export default voterRouter;