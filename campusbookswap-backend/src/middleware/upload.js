// src/middleware/upload.js
import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

// Configure Cloudinary storage
const storage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: "campusbookswap_uploads",
    // Optionally use transformations e.g. resize
    // format: async (req, file) => 'jpg',
    allowed_formats: ["jpg", "png", "jpeg"],
    // public_id can be customized here if needed
  },
});

// File filter and limits
const fileFilter = (req, file, cb) => {
  const allowed = ["image/jpeg", "image/jpg", "image/png"];
  if (!allowed.includes(file.mimetype)) {
    return cb(
      new Error("Invalid file type. Only JPG and PNG are allowed."),
      false
    );
  }
  cb(null, true);
};

const limits = {
  fileSize: 2 * 1024 * 1024, // 2 MB max per file (adjust as needed)
};

const upload = multer({ storage, fileFilter, limits });

export default upload;

// import multer from "multer";
// import { CloudinaryStorage } from "multer-storage-cloudinary";
// import cloudinary from "../config/cloudinary.js";

// const storage = new CloudinaryStorage({
//   cloudinary,
//   params: {
//     folder: "campusbookswap_uploads",
//     allowed_formats: ["jpg", "png", "jpeg"],
//   },
// });

// const upload = multer({ storage });

// export default upload;
