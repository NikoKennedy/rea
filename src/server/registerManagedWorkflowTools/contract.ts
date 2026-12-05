import {
  type ContractNamed,
  requireContractByName,
} from "../../contracts/contractByName.js";
import { MANAGED_WORKFLOW_TOOL_CONTRACTS } from "../../contracts/managed/managedWorkflowToolContracts.js";

/** Locate one managed workflow tool contract by exact name. */
export const managedWorkflowContract = <
  TName extends (typeof MANAGED_WORKFLOW_TOOL_CONTRACTS)[number]["name"],
>(
  name: TName,
): ContractNamed<typeof MANAGED_WORKFLOW_TOOL_CONTRACTS, TName> =>
  requireContractByName(
    MANAGED_WORKFLOW_TOOL_CONTRACTS,
    name,
    (missing) => `Missing ${missing} contract`,
  );
