import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { AppSettings, FeedEvent, ProfileSnapshot, TrainingExample } from "../shared/domain";
import { DEFAULT_SETTINGS } from "../shared/defaults";

interface DatingAssistantDB extends DBSchema {
  settings: { key: string; value: { key: string; settings: AppSettings } };
  trainingExamples: {
    key: string; value: TrainingExample; indexes: { "by-createdAt": number };
  };
  profiles: {
    key: string; value: ProfileSnapshot; indexes: { "by-capturedAt": number };
  };
  feedEvents: {
    key: string; value: FeedEvent;
    indexes: { "by-createdAt": number; "by-profileId": string };
  };
}

const DB_NAME = "vk-dating-assistant";
const DB_VERSION = 1;
let databasePromise: Promise<IDBPDatabase<DatingAssistantDB>> | undefined;

export function getDatabase(): Promise<IDBPDatabase<DatingAssistantDB>> {
  if (!databasePromise) {
    databasePromise = openDB<DatingAssistantDB>(DB_NAME, DB_VERSION, {
      upgrade(database) {
        database.createObjectStore("settings", { keyPath: "key" });
        const examples = database.createObjectStore("trainingExamples", { keyPath: "id" });
        examples.createIndex("by-createdAt", "createdAt");
        const profiles = database.createObjectStore("profiles", { keyPath: "id" });
        profiles.createIndex("by-capturedAt", "capturedAt");
        const events = database.createObjectStore("feedEvents", { keyPath: "id" });
        events.createIndex("by-createdAt", "createdAt");
        events.createIndex("by-profileId", "profileId");
      }
    });
  }
  return databasePromise;
}

export async function getSettings(): Promise<AppSettings> {
  const database = await getDatabase();
  const stored = await database.get("settings", "app");
  return stored?.settings ?? DEFAULT_SETTINGS;
}
export async function saveSettings(settings: AppSettings): Promise<void> {
  const database = await getDatabase();
  await database.put("settings", { key: "app", settings });
}
export async function saveTrainingExample(example: TrainingExample): Promise<void> {
  const database = await getDatabase();
  await database.put("trainingExamples", example);
}
export async function listTrainingExamples(): Promise<TrainingExample[]> {
  const database = await getDatabase();
  return database.getAll("trainingExamples");
}
export async function saveProfile(profile: ProfileSnapshot): Promise<void> {
  const database = await getDatabase();
  await database.put("profiles", profile);
}
export async function saveFeedEvent(event: FeedEvent): Promise<void> {
  const database = await getDatabase();
  await database.put("feedEvents", event);
}
