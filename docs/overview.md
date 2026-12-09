# Overview

XrmDefinitelyTyped generates TypeScript declaration files (`.d.ts`) from the metadata of a Dynamics 365 CE / Dataverse environment. It is the client-side counterpart of `CrmSvcUtil`: instead of early-bound .NET classes it produces typings for form scripts and Web API queries.

This repository is a fork of [context-and-oss/XrmDefinitelyTyped](https://github.com/context-and-oss/XrmDefinitelyTyped) (formerly `delegateas/XrmDefinitelyTyped`). The fork's `gh_master` was identical to upstream `gh_master` (v6.6.1) when these documents were written.

## What it generates

Given a connection (or a saved metadata file) and a list of entities or solutions, one run produces:

| Output | Location | Purpose |
| --- | --- | --- |
| `xrm.d.ts` | `out/` | The `Xrm` client API, assembled from a base file plus version-specific extensions |
| Form typings | `out/Form/<entity>/<FormType>/<FormName>.d.ts` | One interface per form, with typed `getAttribute`/`getControl` overloads, tabs, sections, quick view forms and BPF header controls |
| Option set enums | `out/_internal/Enum/*.d.ts` | `const enum` per option set, named after the labels |
| Web API entity typings | `out/Web/*.d.ts`, `out/_internal/web-entities.d.ts` | Select, filter, expand, create, update and result types used by XrmQuery |
| REST (2011 OData) entity typings | `out/REST/*.d.ts` | For the legacy `SDK.REST` endpoint |
| View typings | `out/View/*.d.ts` | Typed result rows of saved views (CRM 8.2+) |
| Web resource and LCID typings | `out/_internal/WebResources.d.ts`, `out/_internal/Enum/LCID.d.ts` | Image web resource names and language codes (CRM 8.2+) |
| XrmQuery library | `jsLib/dg.xrmquery.web(.min).js`, `dg.xrmquery.web.d.ts` | A small runtime library for strongly typed Web API queries |
| BPF typings | `out/_internal/BPF.d.ts` | Process IDs and per process the IDs of its stages, as `const enum`s (CRM 8.0+) |
| XrmBpf library | `jsLib/dg.xrmbpf(.min).js`, `dg.xrmbpf.d.ts` | Typed helpers to move between business process flow stages and react to stage changes (`bpfHelpers`) |

Typings depend on the target CRM version: APIs that do not exist in that version are left out, and APIs deprecated in it (such as `Xrm.Page` in v9) are only included with `useDeprecated`. With `legacyWebClient`, APIs that only exist in Unified Interface are left out as well.

## What it does not do

- It does not type `Xrm.WebApi` per entity. `Xrm.WebApi.retrieveRecord` and similar return `Promise<any>`; typed queries go through XrmQuery instead.
- `ExecutionContext.getFormContext()` returns an untyped form. You cast it to the generated form interface (see [usage.md](usage.md)).
- It does not generate typings for custom APIs, actions or functions (upstream #9, #239).
