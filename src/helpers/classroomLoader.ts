import type { ClassroomInterface } from "./interfaces";

// Null when the classroom does not exist. Any other failure throws, so an outage is not shown as a bad link.
export async function loadClassroom(apiUrl: string, id: string): Promise<ClassroomInterface | null> {
  const response = await fetch(apiUrl + "/classrooms/" + encodeURIComponent(id), { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Could not load classroom: " + response.status);
  return await response.json();
}
