import { describe, it, expect } from '@jest/globals';
import type Graph from '../src/graph';
import { waitForIndexes } from './waitForIndexes';

/** A graph whose `listIndices()` reports the given statuses, one list per call; the last one repeats */
function graphReporting(...replies: string[][]) {
    let calls = 0;
    const graph = {
        listIndices: async () => replies[Math.min(calls++, replies.length - 1)].map((status) => ({ status })),
    } as unknown as Graph;
    return { graph, calls: () => calls };
}

const BUILDING = '[Indexing] 0/2: UNDER CONSTRUCTION';

describe('waitForIndexes', () => {
    it('polls until an index exists and every index is built', async () => {
        const { graph, calls } = graphReporting(
            [], [BUILDING, 'OPERATIONAL'], ['OPERATIONAL', 'OPERATIONAL']
        );
        await waitForIndexes(graph);
        expect(calls()).toBe(3);
    });

    it('fails with the statuses when an index is not built in time', async () => {
        await expect(waitForIndexes(graphReporting([BUILDING]).graph, 0))
            .rejects.toThrow(`Indexes not built within 0 ms: ${BUILDING}`);
        await expect(waitForIndexes(graphReporting([]).graph, 0)).rejects.toThrow('none found');
    });
});
