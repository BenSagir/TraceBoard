import { extractMentionTokens } from './mention-parser.util';

describe('extractMentionTokens', () => {
  it('extracts a single mention', () => {
    expect(extractMentionTokens('hey @alice check this')).toEqual(['alice']);
  });

  it('extracts multiple unique mentions in order of first appearance', () => {
    expect(extractMentionTokens('@alice and @bob please review')).toEqual(['alice', 'bob']);
  });

  it('dedupes repeated mentions', () => {
    expect(extractMentionTokens('@alice @alice @alice')).toEqual(['alice']);
  });

  it('lowercases mentions so lookup is case-insensitive', () => {
    expect(extractMentionTokens('@Alice')).toEqual(['alice']);
  });

  it('returns an empty array when there are no mentions', () => {
    expect(extractMentionTokens('no mentions here')).toEqual([]);
  });

  it('does not treat an email address as a mention', () => {
    expect(extractMentionTokens('contact me at test@example.com')).toEqual([]);
  });

  it('does not match a bare @ with no following word characters', () => {
    expect(extractMentionTokens('just an @ symbol')).toEqual([]);
  });

  it('matches a mention at the very start of the comment', () => {
    expect(extractMentionTokens('@bob can you take a look?')).toEqual(['bob']);
  });
});
