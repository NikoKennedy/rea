import { describe, expect, it } from "vitest";

import { MANAGED_WORKFLOW_TOOL_CONTRACTS } from "../../contracts/managed/managedWorkflowToolContracts.js";
import { managedWorkflowContract } from "./contract.js";

describe("managed workflow contracts", () => {
  it("resolves each contract by name, independent of catalog order", () => {
    const names = MANAGED_WORKFLOW_TOOL_CONTRACTS.map(
      (contract) => contract.name,
    );
    expect(new Set(names).size).toBe(names.length);
    for (const contract of MANAGED_WORKFLOW_TOOL_CONTRACTS) {
      expect(managedWorkflowContract(contract.name)).toBe(contract);
      expect(managedWorkflowContract(contract.name).name).toBe(contract.name);
    }
  });
});
