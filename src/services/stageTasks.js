import { request } from "./auth.js";

const tasksPath = (stageId) => `/api/stages/${stageId}/taches`;
const submissionsPath = (stageId, taskId) => `${tasksPath(stageId)}/${taskId}/soumissions`;

export const getStageTasks = (stageId, signal) => request(tasksPath(stageId), { signal });
export const createStageTask = (stageId, body) => request(tasksPath(stageId), { method: "POST", body });
export const startStageTask = (stageId, taskId) => request(`${tasksPath(stageId)}/${taskId}/demarrer`, { method: "PATCH" });
export const submitStageTask = (stageId, taskId, body) => request(submissionsPath(stageId, taskId), { method: "POST", body });
export const reviewStageTask = (stageId, taskId, submissionId, body) =>
  request(`${submissionsPath(stageId, taskId)}/${submissionId}`, { method: "PATCH", body });
export const downloadStageTaskAttachment = (stageId, taskId, submissionId) =>
  request(`${submissionsPath(stageId, taskId)}/${submissionId}/fichier`, { responseType: "blob" });
