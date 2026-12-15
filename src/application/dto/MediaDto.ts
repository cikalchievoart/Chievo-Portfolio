export interface UploadMediaDto {
  file: File | Blob | null;
  fileName?: string;
  folder?: string;
}
