/**
 * Resolve a catalog entry by its name. Array position must not choose which
 * operation a caller gets: reordering the catalog is not a behavior change.
 */
export type ContractNamed<
  TCatalog extends readonly { readonly name: string }[],
  TName extends TCatalog[number]["name"],
> = Extract<TCatalog[number], { readonly name: TName }>;

/** Return the catalog member whose name is `name`, or throw if it is absent. */
export const requireContractByName = <
  TCatalog extends readonly { readonly name: string }[],
  TName extends TCatalog[number]["name"],
>(
  catalog: TCatalog,
  name: TName,
  missing: (name: string) => string,
): ContractNamed<TCatalog, TName> => {
  const contract = catalog.find((candidate) => candidate.name === name);
  if (contract === undefined || contract.name !== name)
    throw new Error(missing(name));
  return contract as ContractNamed<TCatalog, TName>;
};
