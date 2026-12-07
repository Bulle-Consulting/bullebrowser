import { describe, expect, it } from 'vitest';
import { browserSearch, webSearchTool } from '@bullebrowser/agent-core';

describe('mobile web_search', () => {
  it('loads the results page directly in the visible tab and returns real sources', async () => {
    const visited: string[] = [];
    let url = 'about:blank';
    const runtime = {
      activeTabId: 't1',
      async navigate(_tab: string, to: string) {
        visited.push(to);
        url = to;
        return { url };
      },
      async readPage() {
        return { url, title: 'Results', text: 'results' };
      },
      async listLinks() {
        return [
          {
            text: 'Texas Education Agency grants',
            href: 'https://tea.texas.gov/finance-and-grants/grants',
          },
          { text: 'Startpage settings', href: 'https://www.startpage.com/settings' },
        ];
      },
      async waitFor() {
        return { matched: true };
      },
      type: undefined,
      pressKey: undefined,
    };
    const signal = new AbortController().signal;
    const tool = webSearchTool({
      signal,
      browserSearch: browserSearch({
        runtime: runtime as never,
        activeTabId: () => runtime.activeTabId,
        signal,
      }),
    });
    const result = (await tool.execute({ query: 'youth education grants Texas' })) as {
      results: { url: string }[];
    };
    expect(visited[0]).toMatch(/^https:\/\/www\.startpage\.com\/do\/search\?q=/);
    expect(result.results.map((entry) => entry.url)).toEqual([
      'https://tea.texas.gov/finance-and-grants/grants',
    ]);
  });
});
