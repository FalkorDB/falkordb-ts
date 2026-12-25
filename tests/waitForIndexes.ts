import type Graph from '../src/graph';

/**
 * Waits until every index of the graph is built. The server builds an index in
 * the background, and a search made meanwhile finds nothing.
 */
export async function waitForIndexes(graph: Graph, timeoutMs = 10000): Promise<void> {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
        const statuses = (await graph.listIndices()).map((index) => index.status);
        if (statuses.length > 0 && statuses.every((status) => status === 'OPERATIONAL')) return;
        if (Date.now() >= deadline) {
            throw new Error(`Indexes not built within ${timeoutMs} ms: ${statuses.join(', ') || 'none found'}`);
        }
        await new Promise((resolve) => setTimeout(resolve, 20));
    }
}
