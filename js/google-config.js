/**
 * Google OAuth + Drive config
 * Client ID from Google Cloud Console → Clients
 */
const GOOGLE_CLIENT_ID = "1067682935696-lpl78rc00k0fm1c84jote55e681jmncb.apps.googleusercontent.com";

/**
 * Class Representative Gmail addresses (lowercase).
 * Only these can edit notices / upload PDFs.
 */
const CR_EMAILS = [
  "nawshad7787@gmail.com"
  // add more CR emails here, e.g. "other.cr@gmail.com"
];

/**
 * Optional: shared Drive folder ID for all PDF uploads.
 * From folder URL: https://drive.google.com/drive/folders/FOLDER_ID
 * Leave empty "" to upload into the signed-in CR's My Drive.
 */
const DRIVE_FOLDER_ID = "";

/** Scopes for login + Drive upload */
const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/userinfo.email",
  "https://www.googleapis.com/auth/userinfo.profile",
  "https://www.googleapis.com/auth/drive.file"
].join(" ");
