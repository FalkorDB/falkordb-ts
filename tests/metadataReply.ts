import { GraphValueTypes } from '../src/enums';

export function metadataReply(...names: string[]) {
    return {
        headers: [[1, 'names']],
        data: [[[GraphValueTypes.ARRAY, names.map((name) => [GraphValueTypes.STRING, name])]]],
        metadata: [],
    };
}
