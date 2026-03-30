export function getCloudinaryFileData(file) {
  if (!file) {
    return {
      url: null,
      publicId: null,
    };
  }

  return {
    url: file.secure_url || file.url || file.path || null,
    publicId: file.public_id || file.filename || null,
  };
}
