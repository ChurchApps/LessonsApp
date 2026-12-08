// The form for an S3 presigned POST. A server on @churchapps/apihelper 1.x returns its own Content-Type (pinned by
// the policy) and, when the object is public, acl; those must be sent once and as given, since the policy lists
// every allowed field and S3 rejects a repeated one. Older servers return neither, so the browser adds them as
// before: public-read and the file's own type.
export function buildPresignedFormData(fields: Record<string, string> | undefined, file: Blob): FormData {
  const serverFields = fields || {};
  const formData = new FormData();
  if (!("Content-Type" in serverFields)) {
    if (!("acl" in serverFields)) formData.append("acl", "public-read");
    formData.append("Content-Type", file.type);
  }
  for (const property in serverFields) formData.append(property, serverFields[property]);
  formData.append("file", file);
  return formData;
}
