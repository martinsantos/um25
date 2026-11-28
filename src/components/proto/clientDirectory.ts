import { isNamedClient } from './catalogEditorial';
import { clientKey } from './catalogFilters';
import { publicCaseTitle } from './casePresentation';

type ClientStory = Parameters<typeof publicCaseTitle>[0] & { year: number };
type ClientWork = { id: number; title: string };

export function clientsForStories(stories: readonly ClientStory[]) {
  const clients = new Map<string, { name: string; count: number; years: Set<number>; works: ClientWork[] }>();
  for (const story of stories) {
    const { client, year } = story;
    if (!isNamedClient(client)) continue;
    const key = clientKey(client);
    if (!key) continue;
    const row = clients.get(key) ?? { name: client, count: 0, years: new Set<number>(), works: [] };
    row.count++;
    if (year > 0) row.years.add(year);
    const title = publicCaseTitle(story).trim();
    if (title) row.works.push({ id: story.id, title });
    clients.set(key, row);
  }
  return [...clients.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'es'));
}
