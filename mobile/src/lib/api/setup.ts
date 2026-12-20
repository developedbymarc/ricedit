import {
  TActionResult,
  TDesktopWM,
  TDewmFilter,
  TDistro,
  TDistroFilter,
  TQueueStatus,
  TOptionSets,
  TReport,
  TSetup,
  TShell,
  TShellFilter,
  TTerminal,
  TTerminalFilter,
  TVerdict,
} from "../../data/types";
import { apiRequest } from "../api/client";
import { toActionResult } from "../api/actionResult";

type SetupInput = {
  title: string;
  description: string;
  repoUrl: string;
  distro: TDistro;
  dewm: TDesktopWM;
  shell: TShell;
  terminal: TTerminal;
};

export type TSetupImage = {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
};

async function toSetupFormData(
  fields: Record<string, string>,
  image: TSetupImage | null,
): Promise<FormData> {
  const formData = new FormData();
  for (const [name, value] of Object.entries(fields)) {
    formData.append(name, value);
  }
  if (image === null) {
    formData.append("removeThumbnail", "true");
    return formData;
  }

  const response = await fetch(image.uri);
  if (!response.ok) {
    throw new Error("Could not read the selected thumbnail");
  }
  const blob = await response.blob();
  if (blob.size === 0) {
    throw new Error("The selected thumbnail is empty");
  }
  const type = image.mimeType || blob.type || "image/jpeg";
  const extension = type.split("/")[1] || "jpg";
  formData.append("thumbnail", blob, image.fileName || `thumbnail.${extension}`);
  return formData;
}

export const filterSetups = (
  setups: TSetup[],
  searchText: string,
  distro: TDistroFilter,
  dewm: TDewmFilter,
  shell: TShellFilter,
  terminal: TTerminalFilter,
): TSetup[] => {
  const query = searchText.trim().toLowerCase();
  return setups.filter((setup) => {
    if (distro !== "Any" && setup.distro !== distro) return false;
    if (dewm !== "Any" && setup.dewm !== dewm) return false;
    if (shell !== "Any" && setup.shell !== shell) return false;
    if (terminal !== "Any" && setup.terminal !== terminal) return false;

    const searchableText = [
      setup.title,
      setup.description,
      setup.distro,
      setup.dewm,
      setup.shell,
      setup.terminal,
    ]
      .join(" ")
      .toLowerCase();
    return query.length === 0 || searchableText.includes(query);
  });
};

export async function getSetups(): Promise<TSetup[]> {
  const response = await apiRequest<{ setups: TSetup[] }>("/setup");
  return response.setups;
}

export async function getOptions(): Promise<TOptionSets> {
  const response = await apiRequest<{ options: TOptionSets }>("/options");
  return response.options;
}

export async function getReportsForSetup(setupId: string): Promise<TReport[]> {
  const response = await apiRequest<{ reports: TReport[] }>(
    `/setup/${encodeURIComponent(setupId)}/report`,
  );
  return response.reports;
}

export async function getSetupById(setupId: string): Promise<TSetup> {
  const response = await apiRequest<{ setup: TSetup }>(
    `/setup/${encodeURIComponent(setupId)}`,
  );
  return response.setup;
}

export const addSetup = async (
  title: string,
  description: string,
  repoUrl: string,
  distro: TDistro,
  dewm: TDesktopWM,
  shell: TShell,
  terminal: TTerminal,
  thumbnail?: TSetupImage,
): Promise<
  TActionResult<"Setup added successfully", "Failed to add setup">
> => {
  const body: SetupInput = { title, description, repoUrl, distro, dewm, shell, terminal };
  const requestBody = thumbnail
    ? await toSetupFormData(body, thumbnail)
    : JSON.stringify(body);
  const result = await toActionResult(
    apiRequest<{ setup: TSetup }>("/setup", {
      method: "POST",
      body: requestBody,
    }),
    () => "Failed to add setup" as const,
  );
  return result.success
    ? { success: true, data: "Setup added successfully" }
    : result;
};

export const updateSetup = async (
  setupId: string,
  title?: string,
  description?: string,
  repoUrl?: string,
  distro?: TDistro,
  dewm?: TDesktopWM,
  shell?: TShell,
  terminal?: TTerminal,
  thumbnail?: TSetupImage | null,
): Promise<
  TActionResult<"Setup updated successfully", "Failed to update setup">
> => {
  const body = {
    ...(title !== undefined ? { title } : {}),
    ...(description !== undefined ? { description } : {}),
    ...(repoUrl !== undefined ? { repoUrl } : {}),
    ...(distro !== undefined ? { distro } : {}),
    ...(dewm !== undefined ? { dewm } : {}),
    ...(shell !== undefined ? { shell } : {}),
    ...(terminal !== undefined ? { terminal } : {}),
  };
  const requestBody =
    thumbnail === undefined
      ? JSON.stringify(body)
      : await toSetupFormData(body, thumbnail);
  const result = await toActionResult(
    apiRequest<{ setup: TSetup }>(`/setup/${encodeURIComponent(setupId)}`, {
      method: "PATCH",
      body: requestBody,
    }),
    () => "Failed to update setup" as const,
  );
  return result.success
    ? { success: true, data: "Setup updated successfully" }
    : result;
};

export const deleteSetup = async (
  setupId: string,
): Promise<
  TActionResult<"Setup deleted successfully", "Failed to delete setup">
> => {
  const result = await toActionResult(
    apiRequest<void>(`/setup/${encodeURIComponent(setupId)}`, {
      method: "DELETE",
    }),
    () => "Failed to delete setup" as const,
  );
  return result.success
    ? { success: true, data: "Setup deleted successfully" }
    : result;
};

export const saveToQueue = async (
  setupId: string,
  status: TQueueStatus,
): Promise<
  TActionResult<"Queue entry saved successfully", "Failed to save queue entry">
> => {
  const result = await toActionResult(
    apiRequest<void>(`/setup/${encodeURIComponent(setupId)}/queue`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
    () => "Failed to save queue entry" as const,
  );
  return result.success
    ? { success: true, data: "Queue entry saved successfully" }
    : result;
};

export const changeQueueStatus = async (
  setupId: string,
  status: TQueueStatus,
): Promise<
  TActionResult<
    "Queue status changed successfully",
    "Failed to change queue status"
  >
> => {
  const result = await toActionResult(
    apiRequest<void>(`/setup/${encodeURIComponent(setupId)}/queue`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    }),
    () => "Failed to change queue status" as const,
  );
  return result.success
    ? { success: true, data: "Queue status changed successfully" }
    : result;
};

export const removeFromQueue = async (
  setupId: string,
): Promise<
  TActionResult<
    "Removed from queue successfully",
    "Failed to remove from queue"
  >
> => {
  const result = await toActionResult(
    apiRequest<void>(`/setup/${encodeURIComponent(setupId)}/queue`, {
      method: "DELETE",
    }),
    () => "Failed to remove from queue" as const,
  );
  return result.success
    ? { success: true, data: "Removed from queue successfully" }
    : result;
};

export const addReport = async (
  setupId: string,
  distro: TDistro,
  verdict: TVerdict,
  note: string,
): Promise<
  TActionResult<"Report added successfully", "Failed to add report">
> => {
  const result = await toActionResult(
    apiRequest<{ report: TReport }>(
      `/setup/${encodeURIComponent(setupId)}/report`,
      {
        method: "POST",
        body: JSON.stringify({ distro, verdict, note }),
      },
    ),
    () => "Failed to add report" as const,
  );
  return result.success
    ? { success: true, data: "Report added successfully" }
    : result;
};
