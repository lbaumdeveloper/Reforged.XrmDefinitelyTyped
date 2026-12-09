# To do

## Ideas

### Backwards compatibility with the legacy web client

Some customers still use the legacy web client, so the generated typings and helpers must keep working there, not only in Unified Interface.

- Done: `/legacyWebClient:true` leaves out Unified Interface only APIs and includes `Xrm.Page` (see [usage.md](usage.md#targeting-the-legacy-web-client)). Both outputs are compiled in the tests.
- Verify the inferred entries of that list against a legacy web client on 9.0 and 9.1 on-premises.
- Helpers should go through `formContext` and fall back to `Xrm.Page` only where `formContext` is not available.
- Keep the Web API version configurable, because older on-premises servers do not support 9.2.

### Helper functions next to the Xrm types

Ship a small, typed runtime library together with the generated typings, in the same way XrmQuery is shipped today.

- Form helpers: show/hide/require/disable groups of fields, notifications, tab and section visibility, typed lookup values.
- Typed wrappers around `Xrm.WebApi` that use the generated entity types, as an alternative to XrmQuery's own `XMLHttpRequest`.
- Ship ES modules as well as the current global scripts, so helpers work with bundlers.

### Stage management for business process flows

- Done: process and stage IDs per process (`_internal/BPF.d.ts`) and the `XrmBpf` helper library (`/bpfHelpers:true`): moving to the next, previous or a given stage, and stage change handlers that are typed per process. See [usage.md](usage.md#managing-business-process-flow-stages).
- Try `XrmBpf` on a real form, in Unified Interface and in the legacy web client, including cross-table stages and branching paths. So far it is only tested against an in-memory process module.
- A handler for `addOnPreProcessStatusChange` (Unified Interface only) and helpers to switch between process instances.
- Header controls of each stage (`header_process_*`) are typed per form, but not grouped by stage.

## Suggested follow-ups from the code review

See [current-state.md](current-state.md) for details.

- Replace ADAL/WS-Trust authentication (move to `Microsoft.PowerPlatform.Dataverse.Client` or a newer XrmTooling).
- Return the typed form from `getFormContext()`, for example with a generic `ExecutionContext` or a helper.
- Make following expand `nextLink`s optional (#319, #195).
- Offer option sets as plain enums or union types as well as `const enum` (#251).
- Update the TypeScript toolchain beyond 2.9 and the gulp dependencies.
- Decide whether to follow the upstream C# rewrite (`rewrite` branch, v7 previews) or keep this F# line.
