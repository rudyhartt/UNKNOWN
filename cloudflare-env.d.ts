declare namespace Cloudflare {
  interface Env {
    SITE_PASSWORD?: string;
    SESSION_SECRET?: string;
    DB?: D1Database;
    BUCKET?: R2Bucket;
  }
}
