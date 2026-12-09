# Architecture

The generator is an F# console application (`src/XrmDefinitelyTyped`, `net462`). The TypeScript resources it ships (Xrm typings and the XrmQuery library) live next to it and are compiled by gulp as part of the build.

## Pipeline

```
CommandLine ─► Retrieval ─► RawState ─► Interpretation ─► Intermediate representation ─► CreateTypeScript ─► Files
                 (CRM or XdtData.json)
```

1. **Command line** (`CommandLine/`): parses `/key:value` arguments and `App.config` app settings into `XdtAuthentication`, `XdtRetrievalSettings` and `XdtGenerationSettings` (`Domain.fs`).
2. **Retrieval** (`Crm/`, `Generation/DataRetrieval.fs`): connects to CRM and collects entity metadata, forms (FormXml), views (FetchXml), BPF definitions, image web resources, LCIDs and the CRM version into a `RawState`.
   - `/save` writes the `RawState` to JSON; `/load` reads it back. `src/XrmDefinitelyTyped/XdtData.json` is such a file and is what the test project uses, so generation can run without a CRM connection.
3. **Interpretation** (`Interpretation/`): turns SDK metadata into the intermediate types in `IntermediateRepresentation.fs` (entities, attributes, option sets, forms, views, BPF controls and BPF stages).
4. **TypeScript creation** (`CreateTypeScript/`, `TypeScript/`): builds a small TypeScript AST (`TypeScript.fs`) and renders it to strings (`TsStringUtil.fs`).
5. **File generation** (`Generation/FileGeneration.fs`, `GenerationMain.fs`): clears the output folder, writes the generated files and copies embedded resources. With `formScripts` set, it also scaffolds starter form scripts (`CreateFormScript.fs`) and skips files that already exist.

## Version-specific resources

`Resources/xrm.d.ts` is the base Xrm API. Files in `Resources/Extensions/` are appended to it depending on the CRM version. The file name encodes a range `from-deprecated-removed`:

| Example | Included when |
| --- | --- |
| `xrm_ext_9-.d.ts` | version ≥ 9 |
| `xrm_ext_9.1-.d.ts` | version ≥ 9.1 |
| `xrm_ext_-9-.d.ts` | version < 9, or `useDeprecated` is set (for example `Xrm.Page`) |
| `xrm_ext_7.1-8.2.d.ts` | 7.1 ≤ version < 8.2 |

Declarations in a file with a deprecation version carry a `@deprecated` JSDoc tag with the replacement. The generator removes these tags when the target version is below the deprecation version, so 8.2 typings do not mark `Xrm.Page` as deprecated.

Files named `xrm_uci_ext_*.d.ts` use the same version ranges, but hold APIs that only exist in Unified Interface. They are left out when `legacyWebClient` is set.

The same mechanism extends `dg.xrmquery.web.js` with `Extensions/dg.xrmquery.web_ext_9-.ts` (query functions such as `In`, `Under`), and `dg.xrmbpf.js` with `Extensions/dg.xrmbpf_uci_ext_9-.ts` (`onBeforeStageChange`), which is left out with `legacyWebClient`.

## XrmQuery

`Resources/dg.xrmquery.web.ts` is a runtime library that builds OData query strings from typed lambdas and sends them with `XMLHttpRequest`. It also follows `@odata.nextLink` for paging and expands, and maps between XrmQuery's attribute names (`_guid`, `_formatted`, `_bind$<set>`) and the Web API's.

gulp (`gulpfile.js`) compiles it with TypeScript 2.9.1 into `Resources/Dist`, minifies it, and builds a version bundled with an ES6 Promise polyfill. The generator embeds these files and copies them to `jsLib`.

## XrmBpf

`Resources/dg.xrmbpf.ts` is a runtime library for business process flows, built on `formContext.data.process`. Unlike XrmQuery it uses the Xrm types, so gulp compiles it with its own `tsconfig.xrmbpf.json` against `xrm.d.ts`, the extensions for the latest version and `Resources/_internal/build-stubs.d.ts`, which stands in for the generated `LCID` and `WebResourceImage` types. `CreateTypeScript/CreateBpfDts.fs` writes the process and stage IDs it works with (`_internal/BPF.d.ts`) from the BPF definitions in `clientdata`.

## Tests

`test/` is a mocha + ts-node project. Its typings are generated from `XdtData.json` by running the generator with `src/XrmDefinitelyTyped/App.config`. The tests check XrmQuery query strings, request bodies and result types against fake XHRs, and the form scripts that `App.config` scaffolds into `test/typings/FormScripts`. `test/src/compile-tests` only needs to type-check. The build also writes `xrm.d.ts` and `dg.xrmbpf.d.ts` for 9.1 with and without `legacyWebClient` into `test/typings-dts`, and `test/src/tests/Xrm/legacy-web-client.ts` compiles snippets against both. `test/src/tests/XrmBpf` runs `dg.xrmbpf.js` against an in-memory process module.
