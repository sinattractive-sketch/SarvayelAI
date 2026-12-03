import {collectSystemPromptFragments} from '../index';
import type {SystemPromptContext} from '../types';

const ctx: Omit<SystemPromptContext, 'activeTalents'> = {
  now: new Date('2026-07-15T12:00:00Z'),
  maxToolTurns: 5,
};

describe('collectSystemPromptFragments', () => {
  it('keeps local tools free of online-search system prompts', () => {
    expect(collectSystemPromptFragments(['calculate', 'datetime'], ctx)).toEqual([]);
    expect(collectSystemPromptFragments(['render_html'], ctx)).toEqual([]);
  });

  it('returns nothing for removed network tools', () => {
    expect(collectSystemPromptFragments(['web_search', 'read_url'], ctx)).toEqual([]);
  });

  it('returns nothing when no talents are enabled or names are unknown', () => {
    expect(collectSystemPromptFragments([], ctx)).toEqual([]);
    expect(collectSystemPromptFragments(['not_a_real_talent'], ctx)).toEqual([]);
  });
});
