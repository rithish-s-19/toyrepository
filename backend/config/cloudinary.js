
import cloudinaryPackage from "cloudinary";

const cloudinary = cloudinaryPackage.v2;
function getCloudinary() {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    const error = new Error("Cloudinary is not configured on the server.");
    error.statusCode = 503;
    throw error;
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true
  });
  return cloudinary;
}

function uploadTaskAttachment(buffer) {
  const client = getCloudinary();

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream(
      { folder: "toyjoy/tasks", resource_type: "image" },
      (error, result) => {
        if (error) {
          return reject(error);
        }
        if (!result || !result.secure_url || !result.public_id) {
          return reject(new Error("Cloudinary did not return a valid image URL."));
        }
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

function deleteTaskAttachment(publicId) {
  return getCloudinary().uploader.destroy(publicId, { resource_type: "image" });
}

export { uploadTaskAttachment, deleteTaskAttachment };
