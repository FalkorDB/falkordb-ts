import { describe, it, beforeEach, expect } from '@jest/globals';
import { NullClient } from "../src/clients/nullClient";
import { ConstraintType, EntityType } from "../src/graph";

describe("NullClient Tests", () => {
  let nullClient: NullClient;

  beforeEach(() => {
    nullClient = new NullClient();
  });

  describe("Connection and Initialization Methods", () => {
    it("should throw error on getConnection", () => {
      expect(() => nullClient.getConnection()).toThrow(
        "not connected"
      );
    });

    it("should throw error on init", () => {
      expect(() => nullClient.init(null as any)).toThrow(
        "not connected"
      );
    });

    it("should throw error on quit", () => {
      expect(() => nullClient.quit()).toThrow("not connected");
    });

    it("should throw error on disconnect", () => {
      expect(() => nullClient.disconnect()).toThrow("not connected");
    });
  });

  describe("Graph Management Methods", () => {
    it("should throw error on list", () => {
      expect(() => nullClient.list()).toThrow("not connected");
    });

    it("should throw error on stubs", () => {
      expect(() => nullClient.stubs()).toThrow("not connected");
    });

    it("should throw error on delete", () => {
      expect(() => nullClient.delete("test-graph")).toThrow(
        "not connected"
      );
    });

    it("should throw error on copy", () => {
      expect(() => nullClient.copy("source-graph", "dest-graph")).toThrow(
        "not connected"
      );
    });
  });

  describe("Configuration Methods", () => {
    it("should throw error on configGet", () => {
      expect(() => nullClient.configGet("RESULTSET_SIZE")).toThrow(
        "not connected"
      );
    });

    it("should throw error on configSet", () => {
      expect(() => nullClient.configSet("RESULTSET_SIZE", 1000)).toThrow(
        "not connected"
      );
    });

    it("should throw error on info with no section", () => {
      expect(() => nullClient.info()).toThrow("not connected");
    });

    it("should throw error on info with section", () => {
      expect(() => nullClient.info("server")).toThrow(
        "not connected"
      );
    });
  });

  describe("Query Execution Methods", () => {
    it("should throw error on query", () => {
      expect(() => nullClient.query("test-graph", "RETURN 1")).toThrow(
        "not connected"
      );
    });

    it("should throw error on query with options", () => {
      expect(() =>
        nullClient.query("test-graph", "RETURN 1", { TIMEOUT: 1000 })
      ).toThrow("not connected");
    });

    it("should throw error on roQuery", () => {
      expect(() =>
        nullClient.roQuery("test-graph", "MATCH (n) RETURN n")
      ).toThrow("not connected");
    });

    it("should throw error on roQuery with options", () => {
      expect(() =>
        nullClient.roQuery("test-graph", "MATCH (n) RETURN n", {
          TIMEOUT: 1000,
        })
      ).toThrow("not connected");
    });

    it("should throw error on explain", () => {
      expect(() =>
        nullClient.explain("test-graph", "MATCH (n) RETURN n")
      ).toThrow("not connected");
    });

    it("should throw error on profile", () => {
      expect(() =>
        nullClient.profile("test-graph", "MATCH (n) RETURN n")
      ).toThrow("not connected");
    });
  });

  describe("Monitoring and Memory Methods", () => {
    it("should throw error on slowLog", () => {
      expect(() => nullClient.slowLog("test-graph")).toThrow(
        "not connected"
      );
    });

    it("should throw error on slowLogReset", () => {
      expect(() => nullClient.slowLogReset("test-graph")).toThrow(
        "not connected"
      );
    });

    it("should throw error on memoryUsage with no options", () => {
      expect(() => nullClient.memoryUsage("test-graph")).toThrow(
        "not connected"
      );
    });

    it("should throw error on memoryUsage with options", () => {
      expect(() =>
        nullClient.memoryUsage("test-graph", {
          SAMPLES: 10,
        })
      ).toThrow("not connected");
    });
  });

  describe("Constraint Management Methods", () => {
    it("should throw error on constraintCreate for unique node constraint", () => {
      expect(() =>
        nullClient.constraintCreate(
          "test-graph",
          ConstraintType.UNIQUE,
          EntityType.NODE,
          "Person",
          "email"
        )
      ).toThrow("not connected");
    });

    it("should throw error on constraintCreate for unique relationship constraint", () => {
      expect(() =>
        nullClient.constraintCreate(
          "test-graph",
          ConstraintType.UNIQUE,
          EntityType.RELATIONSHIP,
          "KNOWS",
          "since"
        )
      ).toThrow("not connected");
    });

    it("should throw error on constraintCreate with multiple properties", () => {
      expect(() =>
        nullClient.constraintCreate(
          "test-graph",
          ConstraintType.UNIQUE,
          EntityType.NODE,
          "Person",
          "firstName",
          "lastName"
        )
      ).toThrow("not connected");
    });

    it("should throw error on constraintDrop for unique node constraint", () => {
      expect(() =>
        nullClient.constraintDrop(
          "test-graph",
          ConstraintType.UNIQUE,
          EntityType.NODE,
          "Person",
          "email"
        )
      ).toThrow("not connected");
    });

    it("should throw error on constraintDrop for unique relationship constraint", () => {
      expect(() =>
        nullClient.constraintDrop(
          "test-graph",
          ConstraintType.UNIQUE,
          EntityType.RELATIONSHIP,
          "KNOWS",
          "since"
        )
      ).toThrow("not connected");
    });

    it("should throw error on constraintDrop with multiple properties", () => {
      expect(() =>
        nullClient.constraintDrop(
          "test-graph",
          ConstraintType.UNIQUE,
          EntityType.NODE,
          "Person",
          "firstName",
          "lastName"
        )
      ).toThrow("not connected");
    });
  });

  describe("Method Call Verification", () => {
    it("should include method name and guidance in error message", () => {
      expect(() => nullClient.query("test", "query")).toThrow(
        "NullClient.query() called on a client that is not connected. " +
        "Create a connected client with FalkorDB.connect() first."
      );
    });

    it("should throw errors synchronously when methods are called", () => {
      // Test that errors are thrown immediately
      expect(() => nullClient.getConnection()).toThrow();
      expect(() => nullClient.list()).toThrow();
      expect(() => nullClient.query("test", "query")).toThrow();
    });

    it("should handle multiple sequential calls", () => {
      // Each call should throw independently
      expect(() => nullClient.list()).toThrow();
      expect(() => nullClient.list()).toThrow();
      expect(() => nullClient.list()).toThrow();
    });

    it("should handle multiple calls in a row", () => {
      // Multiple different methods should all throw
      expect(() => nullClient.list()).toThrow("not connected");
      expect(() => nullClient.info()).toThrow("not connected");
      expect(() => nullClient.configGet("test")).toThrow(
        "not connected"
      );
      expect(() => nullClient.query("g", "q")).toThrow(
        "not connected"
      );
      expect(() => nullClient.delete("g")).toThrow("not connected");
    });
  });
});
