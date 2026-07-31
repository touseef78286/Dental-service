/**
 * Storage Provider Abstraction
 *
 * Decouples domain services and repositories from specific image hosting providers
 * (e.g. Local Disk, Cloudinary, AWS S3, Supabase Storage).
 */

export interface StorageUploadResult {
  url: string;
  key?: string;
}

export interface StorageProvider {
  /**
   * Uploads an image payload and returns the resolved public URL and optional storage key.
   */
  uploadImage(fileBuffer: Buffer, filename: string, folder?: string): Promise<StorageUploadResult>;

  /**
   * Deletes an image from storage using its URL or key.
   */
  deleteImage(urlOrKey: string): Promise<boolean>;

  /**
   * Normalizes an asset path into a fully qualified public URL.
   */
  getPublicUrl(pathOrUrl: string): string;
}

/**
 * Default URL/Path Normalizer Provider
 * Serves local public assets and standard external CDN URLs.
 */
export class DefaultUrlStorageProvider implements StorageProvider {
  async uploadImage(
    fileBuffer: Buffer,
    filename: string,
    folder = 'uploads',
  ): Promise<StorageUploadResult> {
    const cleanFilename = filename.toLowerCase().replace(/[^a-z0-9\._-]/g, '-');
    const url = `/images/${folder}/${cleanFilename}`;
    return { url, key: `${folder}/${cleanFilename}` };
  }

  async deleteImage(_urlOrKey: string): Promise<boolean> {
    return true;
  }

  getPublicUrl(pathOrUrl: string): string {
    if (!pathOrUrl) return '';
    if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
      return pathOrUrl;
    }
    return pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  }
}

export const defaultStorageProvider: StorageProvider = new DefaultUrlStorageProvider();
