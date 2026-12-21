import { RedisArgument } from "@redis/client";
import FalkorDB from "../falkordb";
import { ConstraintType, EntityType } from "../enums";
import { Client } from "./client";
import type {
  MemoryUsageOptions,
  MemoryUsageReply,
  PlanOptions,
  QueryOptions,
  SingleGraphConnection,
  SlowLogReply,
  UdfListReply,
} from "../types";

function notConnected(method: string): Error {
  return new Error(
    `NullClient.${method}() called on a client that is not connected. ` +
    'Create a connected client with FalkorDB.connect() first.'
  );
}

/**
 * The `NullClient` class is a placeholder implementation of the `Client` interface.
 *
 * This class is designed to be used in scenarios where a client is required, but no actual
 * implementation is available. All methods in this class throw an error indicating that the
 * client is not connected, guiding the user to call FalkorDB.connect() first.
 *
 * The `NullClient` can serve as a base class or a stub for future implementations, or as a
 * fallback in cases where a functional client is not needed or cannot be instantiated.
 *
 */
export class NullClient implements Client {

  getConnection(): Promise<SingleGraphConnection> {
      throw notConnected('getConnection');
  }
  init(_falkordb: FalkorDB): Promise<void> {
      throw notConnected('init');
  }
  list(): Promise<Array<string>> {
      throw notConnected('list');
  }
  stubs(): Promise<Array<string>> {
      throw notConnected('stubs');
  }
  configGet(_configKey: string): Promise<(string | number)[] | (string | number)[][]> {
      throw notConnected('configGet');
  }
  configSet(_configKey: string, _value: number | string): Promise<void> {
      throw notConnected('configSet');
  }
  info(_section?: string): Promise<(string | string[])[]> {
      throw notConnected('info');
  }
  query<_T>(_graph: string, _query: RedisArgument, _options?: QueryOptions): Promise<any> {
      throw notConnected('query');
  }
  profile<_T>(_graph: string, _query: RedisArgument, _options?: PlanOptions): Promise<any> {
      throw notConnected('profile');
  }
  roQuery<_T>(_graph: string, _query: RedisArgument, _options?: QueryOptions): Promise<any> {
      throw notConnected('roQuery');
  }
  copy<_T>(_srcGraph: string, _destGraph: string): Promise<any> {
      throw notConnected('copy');
  }
  delete(_graph: string): Promise<void> {
      throw notConnected('delete');
  }
  explain(_graph: string, _query: string, _options?: PlanOptions): Promise<any> {
      throw notConnected('explain');
  }
  slowLog(_graph: string): Promise<SlowLogReply> {
    throw notConnected('slowLog');
  }
  slowLogReset(_graph: string): Promise<void> {
    throw notConnected('slowLogReset');
  }
  memoryUsage(
    _graph: string,
    _options?: MemoryUsageOptions
  ): Promise<MemoryUsageReply> {
    throw notConnected('memoryUsage');
  }
  constraintCreate(
    _graph: string,
    _constraintType: ConstraintType,
    _entityType: EntityType,
    _label: string,
    ..._properties: string[]
  ): Promise<void> {
    throw notConnected('constraintCreate');
  }
  constraintDrop(
    _graph: string,
    _constraintType: ConstraintType,
    _entityType: EntityType,
    _label: string,
    ..._properties: string[]
  ): Promise<void> {
    throw notConnected('constraintDrop');
  }
  udfLoad(_name: string, _script: string | Function, _replace?: boolean): Promise<string> {
    throw notConnected('udfLoad');
  }
  udfList(_lib?: string, _withCode?: boolean): Promise<UdfListReply> {
    throw notConnected('udfList');
  }
  udfFlush(): Promise<string> {
    throw notConnected('udfFlush');
  }
  udfDelete(_lib: string): Promise<string> {
    throw notConnected('udfDelete');
  }
  quit(): Promise<void> {
    throw notConnected('quit');
  }
  disconnect(): Promise<void> {
    throw notConnected('disconnect');
  }
}
