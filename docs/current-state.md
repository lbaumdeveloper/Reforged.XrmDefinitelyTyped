# Current state (2026-12-07)

## Summary

The tool builds, generates and passes its tests. For Dynamics 365 CE v9 form scripting and XrmQuery it is usable today. The main risks are old dependencies (authentication libraries and the build tooling) and an upstream project that has moved on to a C# rewrite.

## Verified

| Area | Result |
| --- | --- |
| Generator build | `dotnet build -c Release` succeeds on Linux with the .NET 8 SDK (target `net462`, run with Mono 6.8). No compiler warnings. |
| Generation | Runs offline from `XdtData.json` (`/load`), including `oneFile`, `skipForms` and `views`. The embedded version is 6.6.1. |
| Tests | `npm test` in `test/`: 98 passing before the fixes in this branch, 104 after. |
| TypeScript 2.9.2 (pinned) | Before the fixes, one generated enum failed to compile (invalid character in a member name), which also hid two broken compile tests. After the fixes, the generated typings and tests compile. |
| TypeScript 5.9.3 | Before the fixes, `XrmQuery.update` with a record held in a variable failed to compile. After the fixes, everything compiles. |
| v9 client API | `formContext`, `Xrm.Navigation`, `Xrm.Utility`, `Xrm.WebApi` (untyped), `Xrm.App`, `Xrm.Panel`, side panes, `addOnPostSave`, `addOnLookupTagClick`, BPF events and `getPageContext` are present. `getFormFactor`, `isOffline` and `getSecurityRolePrivilegesInfo` were missing and are added in this branch. |
| npm audit | `src/XrmDefinitelyTyped` (gulp toolchain, build-time only): 42 vulnerabilities (1 critical, 19 high). These only affect the build machine, not the generated output. |
| Fork vs upstream | Fork `gh_master` equals upstream `gh_master`. Upstream's `rewrite` branch is 26 commits ahead: a C# reimplementation released as `tool-v7.0.0-preview.*` and `xrmquery-v7.0.0-preview.*` tags. It removes the F# generator, `xrm.d.ts` and the mocha tests. |

## Dependencies

| Dependency | Version in use | Note |
| --- | --- | --- |
| .NET Framework target | net462 | Needs Windows or Mono to run. |
| Microsoft.CrmSdk.XrmTooling.CoreAssembly | 9.1.0.51 | Old `CrmServiceClient`. |
| Microsoft.IdentityModel.Clients.ActiveDirectory (ADAL) | 3.19.8 | Microsoft has ended support for ADAL. Inferred: OAuth sign-in may stop working at any time. `ClientSecret` or `ConnectionString` with a newer XrmTooling, or moving to `Microsoft.PowerPlatform.Dataverse.Client`, is the likely way forward. |
| Proxy method (`OrganizationServiceProxy`, Office 365 WS-Trust) | – | Microsoft has deprecated WS-Trust authentication for Dataverse. Inferred: the default `Proxy` method will not work against current online environments. |
| Newtonsoft.Json | 10.0.3 | Old; flagged by security scanners (upstream #314). |
| TypeScript (resources and tests) | 2.9.x | Works, but blocks newer language features inside XrmQuery. |
| FAKE 4 / paket / AppVeyor | – | Legacy build path; not used by `dotnet build`. |

## Fixed in this branch

| Fix | Upstream issue |
| --- | --- |
| Option set labels with emoji variation selectors produced invalid enum members | – (found by compiling the test output) |
| Views whose names have no ASCII letters (for example Cyrillic) crashed generation with "index out of range" | #124, #287 |
| Expanding `ownerid` typed the result as `SystemUser & Team` instead of a union | #311 |
| `Filter.$in`/`notIn` sent numbers and GUIDs unquoted, so the Web API rejected the query | #309, #315 |
| `Filter.under`/`underOrEqual`/`notUnder`/`above` sent `PropertyValues`, but Microsoft documents `PropertyValue` | – |
| Request bodies stripped the braces from any `{...}` string, which broke JSON in text columns | #320 |
| An expand `nextLink` to the full related collection was appended to the inlined records, which duplicated them | #319 (duplicates only) |
| The minified XrmQuery files lacked the v9 query functions (`$in`, `under`, …) | #189 |
| `create`/`update` inferred the record type from the record, which failed under TypeScript 5 and missed typos | – |
| `Xrm.Navigation.openUrl` required the options argument | #312 |
| `SaveOptions` lacked `useSchedulingEngine` | #326 |
| `client.getFormFactor`, `client.isOffline` and `userSettings.getSecurityRolePrivilegesInfo` were missing | #304, #317 |
| An empty `Form` folder was created with `skipForms`, and `dg.xrmquery.web.js` was written to the working folder when `jsLib` was not set | – |
| `test/src/compile-tests` used `Xrm.Page` and a renamed form | – |

The expand fix assumes that a `nextLink` with `$skiptoken` continues the inlined page, and that any other link returns the full collection. That matches the report in #319, but was not verified against a live environment.

## Known gaps and open bugs

Not fixed, roughly ordered by impact on v9 projects:

1. **Authentication** depends on ADAL and WS-Trust (see above). Not tested here: no live environment was available.
2. **`getFormContext()` is untyped.** A cast to the form interface is needed.
3. **`Xrm.WebApi` is untyped.** XrmQuery uses its own `XMLHttpRequest` instead (#132).
4. **Expand follows every related `nextLink`**, one request per row (#319, #195).
5. **`const enum` option sets** do not work with `isolatedModules` bundlers (#251).
6. **Default Web API version is 9.2.** Inferred: older on-premises 9.0/9.1 servers need `XrmQuery.setApiVersion("9.0")` (#245).
7. **Image and file columns** have no `_url`/`_name` companion fields (#321).
8. **XrmQuery still falls back to `Xrm.Page`** for the client URL, which the solution checker flags (#292).
9. **Date-only fields** are typed as `Date` but returned as strings (#216, #174).
10. **Boolean switches** need an explicit `:true`.
11. **Missing typings** for custom APIs and actions (#9, #239), and **no batch requests** (#170).

Upstream issues were read from the public GitHub API, because issues are disabled on this fork.
