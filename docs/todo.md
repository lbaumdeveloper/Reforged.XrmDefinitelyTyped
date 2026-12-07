# To do

## Ideas

### Backwards compatibility with the legacy web client

Some customers still use the legacy web client, so the generated typings and helpers must keep working there, not only in Unified Interface.

- Keep generating `Xrm.Page` and other legacy APIs on request (`/useDeprecated:true`), and test that output on every change.
- Mark APIs that only exist in Unified Interface (for example `Xrm.App`, side panes, `addOnPostSave`, `userSettings.roles`) so code that must also run in the legacy web client does not use them by mistake. One option is a generation switch that leaves them out.
- Helpers should go through `formContext` and fall back to `Xrm.Page` only where `formContext` is not available.
- Keep the Web API version configurable, because older on-premises servers do not support 9.2.

### Helper functions next to the Xrm types

Ship a small, typed runtime library together with the generated typings, in the same way XrmQuery is shipped today.

- Form helpers: show/hide/require/disable groups of fields, notifications, tab and section visibility, typed lookup values.
- Typed wrappers around `Xrm.WebApi` that use the generated entity types, as an alternative to XrmQuery's own `XMLHttpRequest`.
- Ship ES modules as well as the current global scripts, so helpers work with bundlers.

### Stage management for business process flows

Typed helpers for BPFs, generated from the BPF definitions the tool already reads:

- Typed stage names and IDs per process.
- Moving to the next or previous stage, or to a named stage, with typed results.
- Stage-change handlers (`addOnPreStageChange`, `addOnStageChange`, `addOnPreProcessStatusChange`) that are typed per process.
- Typed access to the header controls of each stage (`header_process_*`).

## Suggested follow-ups from the code review

See [current-state.md](current-state.md) for details.

- Replace ADAL/WS-Trust authentication (move to `Microsoft.PowerPlatform.Dataverse.Client` or a newer XrmTooling).
- Return the typed form from `getFormContext()`, for example with a generic `ExecutionContext` or a helper.
- Make following expand `nextLink`s optional (#319, #195).
- Offer option sets as plain enums or union types as well as `const enum` (#251).
- Update the TypeScript toolchain beyond 2.9 and the gulp dependencies.
- Decide whether to follow the upstream C# rewrite (`rewrite` branch, v7 previews) or keep this F# line.
