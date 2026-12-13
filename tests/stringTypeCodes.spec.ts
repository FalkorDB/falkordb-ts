import { describe, it, expect } from '@jest/globals';
import Graph from '../src/graph';
import type { Client } from '../src/clients/client';
import { GraphValueTypes } from '../src/enums';

const type = (valueType: GraphValueTypes) => String(valueType);

// With exact integers (the default while schemaHash is on), node-redis returns
// every RESP integer as a string, so compact values carry string type codes.
function graphReplying(reply: unknown, integers: 'number' | 'bigint' = 'number'): Graph {
  const client = { query: async () => reply } as unknown as Client;
  return new Graph(client, 'string-type-codes', {
    schema: {
      generation: 0,
      version: 0,
      hashSupport: true,
      snapshot: {
        hash: '0',
        names: {
          labels: ['Person'],
          relationshipTypes: ['KNOWS'],
          propertyKeys: ['name'],
        },
      },
    },
    integers,
    schemaHash: true,
  });
}

function compactReply(values: Array<unknown>): unknown {
  return {
    headers: values.map((_, i) => [type(GraphValueTypes.STRING), `c${i}`]),
    data: [values],
    metadata: [],
    schema: { hash: '0' },
  };
}

const node = [
  type(GraphValueTypes.NODE),
  ['3', ['0'], [['0', type(GraphValueTypes.STRING), 'Alice']]],
];

const edge = [
  type(GraphValueTypes.EDGE),
  ['7', '0', '1', '2', [['0', type(GraphValueTypes.STRING), 'Alice']]],
];

const path = [
  type(GraphValueTypes.PATH),
  [
    [type(GraphValueTypes.ARRAY), [[type(GraphValueTypes.NODE), ['3', ['0'], []]]]],
    [type(GraphValueTypes.ARRAY), [[type(GraphValueTypes.EDGE), ['7', '0', '1', '2', []]]]],
  ],
];

describe('Reply values with string type codes', () => {
  it('decodes every value type', async () => {
    const graph = graphReplying(
      compactReply([
        [type(GraphValueTypes.NULL), null],
        [type(GraphValueTypes.STRING), 'hello'],
        [type(GraphValueTypes.INTEGER), '42'],
        [type(GraphValueTypes.BOOLEAN), 'true'],
        [type(GraphValueTypes.DOUBLE), '1.5'],
        [type(GraphValueTypes.ARRAY), [[type(GraphValueTypes.INTEGER), '1'], [type(GraphValueTypes.STRING), 'x']]],
        edge,
        node,
        [type(GraphValueTypes.MAP), ['key', [type(GraphValueTypes.INTEGER), '5']]],
        [type(GraphValueTypes.POINT), ['1.5', '2.5']],
        [type(GraphValueTypes.VECTORF32), [1.5, 2.5]],
        path,
      ])
    );

    const { headers, data } = await graph.query('RETURN 1');

    expect(headers).toEqual([
      'c0',
      'c1',
      'c2',
      'c3',
      'c4',
      'c5',
      'c6',
      'c7',
      'c8',
      'c9',
      'c10',
      'c11',
    ]);
    expect(data).toEqual([
      {
        c0: null,
        c1: 'hello',
        c2: 42,
        c3: true,
        c4: 1.5,
        c5: [1, 'x'],
        c6: {
          id: 7,
          sourceId: 1,
          destinationId: 2,
          relationshipType: 'KNOWS',
          properties: { name: 'Alice' },
        },
        c7: { id: 3, labels: ['Person'], properties: { name: 'Alice' } },
        c8: { key: 5 },
        c9: { latitude: 1.5, longitude: 2.5 },
        c10: [1.5, 2.5],
        c11: {
          nodes: [{ id: 3, labels: ['Person'], properties: {} }],
          edges: [
            {
              id: 7,
              sourceId: 1,
              destinationId: 2,
              relationshipType: 'KNOWS',
              properties: {},
            },
          ],
        },
      },
    ]);
  });

  it('still reads integers as bigint when asked', async () => {
    const graph = graphReplying(
      compactReply([
        [type(GraphValueTypes.INTEGER), '42'],
        [type(GraphValueTypes.ARRAY), [[type(GraphValueTypes.INTEGER), '1']]],
      ]),
      'bigint'
    );

    const { data } = await graph.query('RETURN 1');

    expect(data).toEqual([{ c0: 42n, c1: [1n] }]);
  });
});
