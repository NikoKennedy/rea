# REA

Local-only reverse-engineering CLI and MCP. Distinguish observations, derivations, inferences, and unknowns. Preserve Evidence provenance, caller-selected inputs, and session semantics through both adapters.

Do not integrate a capability while its authority, side effects, or required verification are unresolved. Execution, injection, mutation, and protection recovery need an explicit scope decision before they become product behavior.

Ghidra analysis uses ephemeral databases and does not modify executable bytes or drive a GUI. IDA analysis is read-only: never save or close an attached GUI database.

Configuration changes are additive and idempotent, with backups. Setup shows planned changes and waits for approval. Installers do not install unrelated software. Ghidra and IDA are bring-your-own.

Give each interpretation and resource one owner. Consumers use that owner's parsed facts. Preserve identity, omission, uncertainty, and source evidence. Unresolved identity stays unknown; it is not absent, foreign, or aligned. Keep ownership proof separate from validity and readiness. Failed cleanup does not drop observations or release ownership.

Fix the producing representation before adding a downstream repair. Remove superseded representations once consumers have moved.

Limits exist for a format, protocol, authority, or measured resource bound. Return the smallest sufficient answer that still carries provenance, coverage, and limitations. Honor requested detail. Missing coverage is unknown, not absence. Simulated providers do not establish real-provider behavior.

See `docs/architecture.mermaid` when changing composition.
