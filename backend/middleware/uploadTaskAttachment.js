import multer from "multer";

const allowedMimeTypes = new Set(["image/jpeg", "image/png", "image/gif", "image/webp"]);

const taskAttachmentUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 1
  },
  fileFilter(req, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      const error = new Error("Attachment must be a JPEG, PNG, GIF, or WebP image.");
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  }
}).single("attachment");

function handleTaskAttachmentUploadError(error, req, res, next) {
  if (error instanceof multer.MulterError) {
    error.statusCode = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    if (error.code === "LIMIT_FILE_SIZE") {
      error.message = "Attachment must be 5 MB or smaller.";
    } else if (error.code === "LIMIT_UNEXPECTED_FILE") {
      error.message = "Upload one image using the 'attachment' field.";
    }
  }
  next(error);
}

export { taskAttachmentUpload, handleTaskAttachmentUploadError };
