import { cookies } from "next/headers";
import { DEFAULT_PERSON, PERSON_COOKIE_NAME, isPerson, type Person } from "@/lib/person";

/** Current viewer, read from the cookie, and whether somebody actually picked it
 *  (without a cookie it's the default, and /stops asks once). Server-side only —
 *  kept out of person.ts so client components can import the shared constants
 *  there. Calling this opts a route into dynamic rendering: never use it from
 *  /guias, which must stay SSG. */
export async function getViewer(): Promise<{ person: Person; chosen: boolean }> {
  const value = (await cookies()).get(PERSON_COOKIE_NAME)?.value;
  return isPerson(value) ? { person: value, chosen: true } : { person: DEFAULT_PERSON, chosen: false };
}

export async function getPerson(): Promise<Person> {
  return (await getViewer()).person;
}
