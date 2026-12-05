import { describe, expect, it } from "vitest";

import {
  APPLICATION_TOOL_CONTRACTS,
  applicationToolContract,
} from "./applicationToolContracts.js";

describe("application tool contracts", () => {
  it("resolves each contract by name, independent of catalog order", () => {
    const names = APPLICATION_TOOL_CONTRACTS.map((contract) => contract.name);
    expect(new Set(names).size).toBe(names.length);
    for (const contract of APPLICATION_TOOL_CONTRACTS) {
      expect(applicationToolContract(contract.name)).toBe(contract);
      expect(applicationToolContract(contract.name).name).toBe(contract.name);
    }
  });
});
