/** Turf business rules: public listing/detail only show active turfs. */ 
import { unlink } from "node:fs/promises";
import * as turfRepository from "../database/turf.repository";
import {
  PopularLocation,
  Turf,
  TurfDetail,
  TurfImage,
  TurfInput,
  TurfListQuery,
  TurfListResult
} from "../database/turf.repository";
import { resolveUploadFilePath } from "../utils/upload";

export function listTurfs(query: TurfListQuery): Promise<TurfListResult> {
  return turfRepository.listTurfs(query);
}

export function getTurfForPublic(id: number): Promise<TurfDetail> {
  return turfRepository.getTurfById(id, false);
}

export function getTurfForAdmin(id: number): Promise<TurfDetail> {
  return turfRepository.getTurfById(id, true);
}

export function listPopularLocations(limit?: number): Promise<PopularLocation[]> {
  return turfRepository.listPopularLocations(limit);
}

export function createTurf(input: TurfInput, adminUserId: number): Promise<Turf> {
  return turfRepository.insertTurf(input, adminUserId);
}

export function updateTurf(id: number, input: TurfInput): Promise<Turf> {
  return turfRepository.updateTurf(id, input);
}

export function setTurfActive(id: number, isActive: boolean): Promise<Turf> {
  return turfRepository.setTurfActive(id, isActive);
}

export async function addTurfImage(input: {
  turfId: number;
  url: string;
  altText: string | null;
}): Promise<TurfImage> {
  return turfRepository.insertTurfImage(input);
}

export async function removeTurfImage(turfId: number, imageId: number): Promise<TurfImage> {
  const image = await turfRepository.deleteTurfImage(imageId, turfId);
  // Best-effort disk cleanup; a stale file is not a failed operation.
  const filePath = resolveUploadFilePath(image.url);
  if (filePath) {
    await unlink(filePath).catch(() => undefined);
  }
  return image;
}
