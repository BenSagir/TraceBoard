const MENTION_PATTERN = /(?<=^|\s)@([a-zA-Z0-9_]+)/g;

export function extractMentionTokens(body: string): string[] {
  const tokens = new Set<string>();
  for (const match of body.matchAll(MENTION_PATTERN)) {
    tokens.add(match[1].toLowerCase());
  }
  return Array.from(tokens);
}
