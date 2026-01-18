import { apiClient } from "./client";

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
    apiClient.post<UploadUrlResponse>("/storage/upload-url", { fileName, contentType }),

  getDownloadUrl: (objectPath: string) =>
    apiClient.get<DownloadUrlResponse>(`/storage/download-url`, { params: { objectPath } }),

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
