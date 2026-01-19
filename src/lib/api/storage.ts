import { api } from "./client";

export interface UploadUrlResponse {
  uploadUrl: string;
  objectPath: string;
  expiresAt: string;
}

export interface DownloadUrlResponse {
  downloadUrl: string;
  expiresAt: string;
}

export const storageApi = {
  getUploadUrl: (fileName: string, contentType: string) =>
    api.post<UploadUrlResponse>("/storage/upload-url", { fileName, contentType }),

  getDownloadUrl: (objectPath: string) =>
    api.get<DownloadUrlResponse>(`/storage/download-url`, { objectPath }),

  uploadFile: async (file: File): Promise<string> => {
    const { data } = await storageApi.getUploadUrl(file.name, file.type);
    await fetch(data.uploadUrl, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": file.type },
    });
    return data.objectPath;
  },
};
