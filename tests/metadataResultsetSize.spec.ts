import { randomUUID } from 'crypto';
import { afterAll, beforeAll, describe, expect, it } from '@jest/globals';
import FalkorDB from '../src/falkordb';
import type { GraphEdge, GraphNode } from '../src/types';

describe('metadata with a one-row result limit', () => {
    const name = `metadata-resultset-size-${randomUUID()}`;
    const emptyName = `metadata-empty-${randomUUID()}`;
    const options = {
        host: process.env.FALKORDB_HOST || 'localhost',
        port: parseInt(process.env.FALKORDB_PORT || '6379', 10),
        schemaHash: false,
    };
    let setup: FalkorDB;
    let originalLimit: string | number | undefined;

    beforeAll(async () => {
        setup = await FalkorDB.connect(options);
        const config = await setup.configGet('RESULTSET_SIZE');
        if (!Array.isArray(config) || typeof config[1] !== 'number') {
            throw new Error('Unexpected RESULTSET_SIZE config reply');
        }
        originalLimit = config[1];
        const graph = setup.selectGraph(name);
        await graph.query('CREATE (:First)');
        await graph.query('CREATE (:Second)');
        await graph.query('CREATE (:Third)');
        await graph.query('MATCH (a:First), (b:Second) CREATE (a)-[:FIRST]->(b)');
        await graph.query('MATCH (a:Second), (b:Third) CREATE (a)-[:SECOND]->(b)');
        await graph.query('CREATE ({first: 0})');
        await graph.query('CREATE ({first: 1, second: 2})');
        await graph.query('CREATE (:`odd, [label]` {`odd, [key]`: 3})');
        await setup.selectGraph(emptyName).query('CREATE (:Only)');
        await setup.configSet('RESULTSET_SIZE', 1);
    });

    afterAll(async () => {
        if (!setup) return;
        try {
            if (originalLimit !== undefined) {
                await setup.configSet('RESULTSET_SIZE', originalLimit);
            }
        } finally {
            try {
                await Promise.all([
                    setup.selectGraph(name).delete(),
                    setup.selectGraph(emptyName).delete(),
                ]);
            } finally {
                await setup.close();
            }
        }
    });

    it('decodes an entity when other metadata lists are empty', async () => {
        const reader = await FalkorDB.connect(options);
        try {
            const result = await reader.selectGraph(emptyName).roQuery<{ n: GraphNode }>('MATCH (n) RETURN n');
            expect(result.data).toHaveLength(1);
            expect(result.data![0].n).toMatchObject({ labels: ['Only'], properties: {} });
        } finally {
            await reader.close();
        }
    });

    describe.each([
        { readOnly: false, schemaHash: false },
        { readOnly: true, schemaHash: false },
        { readOnly: false, schemaHash: true },
        { readOnly: true, schemaHash: true },
    ])('read-only: $readOnly, schemaHash: $schemaHash', ({ readOnly, schemaHash }) => {
        const cases = [
            {
                name: 'labels',
                query: 'MATCH (n:Second) RETURN n AS entity',
                expected: { labels: ['Second'], properties: {} },
            },
            {
                name: 'relationship types',
                query: 'MATCH ()-[e:SECOND]->() RETURN e AS entity',
                expected: { relationshipType: 'SECOND', properties: {} },
            },
            {
                name: 'property keys',
                query: 'MATCH (n) WHERE n.second = 2 RETURN n AS entity',
                expected: { labels: [], properties: { first: 1, second: 2 } },
            },
            {
                name: 'names containing punctuation',
                query: 'MATCH (n:`odd, [label]`) RETURN n AS entity',
                expected: { labels: ['odd, [label]'], properties: { 'odd, [key]': 3 } },
            },
        ];

        it.each(cases)('decodes $name beyond the first schema ID', async ({ query, expected }) => {
            const reader = await FalkorDB.connect({ ...options, schemaHash });
            try {
                const graph = reader.selectGraph(name);
                const result = readOnly
                    ? await graph.roQuery<{ entity: GraphNode | GraphEdge }>(query)
                    : await graph.query<{ entity: GraphNode | GraphEdge }>(query);
                expect(result.data).toHaveLength(1);
                expect(result.data![0].entity).toMatchObject(expected);
            } finally {
                await reader.close();
            }
        });

        it('decodes multiple entities with different schema IDs in one row', async () => {
            const reader = await FalkorDB.connect({ ...options, schemaHash });
            try {
                const graph = reader.selectGraph(name);
                const query = 'MATCH (n:Second)-[e:SECOND]->(m:Third) RETURN n, e, m';
                type Row = { n: GraphNode; e: GraphEdge; m: GraphNode };
                const result = readOnly ? await graph.roQuery<Row>(query) : await graph.query<Row>(query);
                expect(result.data).toHaveLength(1);
                expect(result.data![0]).toMatchObject({
                    n: { labels: ['Second'] },
                    e: { relationshipType: 'SECOND' },
                    m: { labels: ['Third'] },
                });
            } finally {
                await reader.close();
            }
        });
    });
});
