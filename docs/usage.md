# Usage

## Build

Verified on Linux with the .NET 8 SDK, Mono 6.8 and Node 22:

```sh
cd src/XrmDefinitelyTyped
dotnet build -c Release          # also runs npm install + gulp for the TypeScript resources
cd bin/Release/net462
mono XrmDefinitelyTyped.exe      # on Windows: XrmDefinitelyTyped.exe
```

The FAKE script (`build.cmd`, `build.fsx`) and AppVeyor config are from the original project and need Windows and `nuget.exe`. They were not run.

## Run

Settings come from `XrmDefinitelyTyped.exe.config` app settings, command-line arguments (`/key:value` or `-key:value`), or both with `/useconfig`.

```sh
# Generate from an environment with an app registration
XrmDefinitelyTyped.exe /url:https://org.crm4.dynamics.com \
  /method:ClientSecret /mfaAppId:<app id> /mfaClientSecret:<secret> \
  /solutions:MySolution /out:typings/XRM /jsLib:src/lib /web:WebNs /crmVersion:9.2

# Save metadata once, then generate offline
XrmDefinitelyTyped.exe <connection args> /save:XdtData.json
XrmDefinitelyTyped.exe /load:XdtData.json /out:typings/XRM /web:WebNs
```

The connection examples were not tested against a live environment. Generating from `/load` was verified.

Main arguments:

| Argument | Meaning |
| --- | --- |
| `url`, `method`, `username`, `password`, `domain`, `ap` | Connection. `method` is `Proxy` (default), `OAuth`, `ClientSecret` or `ConnectionString` |
| `mfaAppId`, `mfaReturnUrl`, `mfaClientSecret`, `connectionString` | Credentials for the OAuth, ClientSecret and ConnectionString methods |
| `entities`, `solutions` | Comma-separated entity logical names and/or solution names to generate for |
| `out`, `jsLib`, `tsLib` | Output folders for typings, XrmQuery JavaScript and XrmQuery TypeScript |
| `web`, `rest`, `views` | Generate Web API, REST or view typings in the given namespace |
| `crmVersion` | Target version, for example `9.2` or `8.2` for older on-premises |
| `useDeprecated` | Include deprecated APIs such as `Xrm.Page` |
| `legacyWebClient` | Target the legacy web client: leave out Unified Interface only APIs and include deprecated APIs. See below |
| `skipForms`, `skipInactiveForms`, `oneFile`, `generateMappings` | Boolean switches |
| `formintersect`, `viewintersect` | Create intersected form or view types (`Name:guid;guid,…`) |
| `labelMappings` | Replace characters in labels before they become identifiers |
| `save`, `load` | Write or read the metadata JSON instead of generating from a live connection |
| `formScripts`, `formScriptNs` | Scaffold starter form scripts into a folder, under a root namespace (default `FormScripts`). See below |
| `bpfHelpers` | Ship the `XrmBpf` helper library for business process flows (CRM 8.0 or later). See below |

Boolean switches need a value: `/skipForms:true`. A bare `/skipForms` is read as `false`.

## Writing v9 form scripts

```ts
namespace Contoso.Account {
  export function onLoad(executionContext: Xrm.ExecutionContext<any, any>) {
    const form = <Form.account.Main.Information>executionContext.getFormContext();

    form.getAttribute("accountnumber").setValue("A-1");
    form.getAttribute("address1_shippingmethodcode").setValue(account_address1_shippingmethodcode.Airborne);
    form.getControl("header_process_primarycontactid");
    form.data.process.addOnPreStageChange(() => { /* BPF stage change */ });
  }
}
```

- Attribute and control names are checked against the form, and unknown names return `undefined`.
- Option set values are `const enum`s. These are inlined at compile time, which does not work with `isolatedModules` (Babel, esbuild, some webpack setups; upstream #251).

## Scaffolding form scripts

Set `formScripts` to scaffold a starter script for every main and quick create form, next to the typings:

```sh
XrmDefinitelyTyped.exe /load:XdtData.json /out:typings/XRM /formScripts:src/forms /formScriptNs:Contoso.Crm
```

This writes one file per form, for example `src/forms/account/Main/Information.ts`:

```ts
// Register Contoso.Crm.account.Main.Information.onLoad and Contoso.Crm.account.Main.Information.onSave with "Pass execution context as first parameter".
namespace Contoso.Crm.account.Main.Information {
  export function onLoad(executionContext: Xrm.ExecutionContext<any, any>): void {
    const formContext = executionContext.getFormContext() as Form.account.Main.Information;
  }

  export function onSave(executionContext: Xrm.SaveEventContext<any>): void {
    const formContext = executionContext.getFormContext() as Form.account.Main.Information;
  }
}
```

- Existing files are never overwritten, so rerunning the generator only adds scripts for new forms. The console prints how many files were created and how many already existed.
- Folder and form names match the generated `Form.*` types, including the numbered names for forms that share a name (`Information1`).
- `formScriptNs` may contain dots. It defaults to `FormScripts`.
- `getFormContext` works in both Unified Interface and the legacy web client on v9. With `crmVersion` below 9.0 the scripts use `Xrm.Page` instead.
- With `skipForms:true` no scripts are scaffolded, because the `Form.*` types they use are not generated.
- `formContext` is unused until you add code, so `noUnusedLocals` reports it in a fresh script.

## Targeting the legacy web client

Dynamics 365 CE v9 on-premises (9.0 and 9.1) can still run the legacy web client. Code that must also run there should not use APIs that only exist in Unified Interface. Generate with `legacyWebClient` to leave them out of `xrm.d.ts`, so the compiler reports them:

```sh
XrmDefinitelyTyped.exe /load:XdtData.json /out:typings/XRM /crmVersion:9.1 /legacyWebClient:true
```

- `legacyWebClient` also sets `useDeprecated`, so `Xrm.Page` and other deprecated APIs stay available. They carry a `@deprecated` JSDoc tag that names the replacement, so editors strike them through (TypeScript 4.0 or later).
- Entity, form, view and XrmQuery typings are the same for both clients.
- Prefer `executionContext.getFormContext()` over `Xrm.Page`. It works in both clients on v9.
- XrmQuery uses Web API version 9.2 by default. An on-premises server may not support it, so call `XrmQuery.setApiVersion("9.0")` (or `"9.1"`) before the first query.

Left out with `legacyWebClient`:

| API | Source |
| --- | --- |
| `Xrm.App` (global notifications, side panes) | Microsoft lists `Xrm.App.sidePanes` as unsupported on-premises; the rest is inferred |
| `formContext.ui.headerSection` | Microsoft, unsupported on-premises |
| `formContext.data.entity.addOnPostSave`, `PostSaveEventArgs`, `SaveEventArgs.preventDefaultOnError` | Microsoft, unsupported on-premises |
| `formContext.data.process.addOnPreStageChange`, `addOnPreProcessStatusChange` and their remove methods | "Only supported on the Unified Client" in the client API docs |
| `userSettings.securityRolePrivileges`, `getSecurityRolePrivilegesInfo` | Microsoft, unsupported on-premises (the method is inferred) |
| `formContext.ui.footerSection`, `getContentWindow`, `LookupOptions.disableMru`, `OpenFileOptions.openMode` | "Unified Interface only" in the client API docs, as recorded in `@types/xrm` |
| `Xrm.Navigation.navigateTo`, `Xrm.Utility.getPageContext`, `userSettings.roles`, `Attribute.setIsValid`, `getDataLoadState`, `addOnLookupTagClick`, tab `getContentType`/`setContentType` | Inferred: introduced for Unified Interface. Not verified against a legacy web client |

The list lives in `Resources/Extensions/xrm_uci_ext_*.d.ts`. Move a declaration back into `xrm_ext_*.d.ts` if it turns out to work in the legacy web client.

## Managing business process flow stages

For CRM 8.0 and later, the generator writes `_internal/BPF.d.ts` with the IDs of every business process flow it finds, and per process a `const enum` with the IDs of its stages. Names are the process and stage names without spaces or special characters, numbered if they repeat:

```ts
BPF.ProcessId.LeadtoOpportunitySalesProcess          // "919e14d1-…"
BPF.LeadtoOpportunitySalesProcess.develop            // "bfc9108c-…"
```

The out-of-the-box Dynamics processes store their stage names in lowercase (for example `develop`), so their enum members are lowercase too.

With `/bpfHelpers:true`, the generator also writes the `XrmBpf` helper library: `dg.xrmbpf.d.ts` to `out`, `dg.xrmbpf.js` and `dg.xrmbpf.min.js` to `jsLib`, and `dg.xrmbpf.ts` to `tsLib`. Add `dg.xrmbpf.min.js` as a form library before your own script.

```ts
namespace Contoso.Lead {
  const Stage = BPF.LeadtoOpportunitySalesProcess;

  export function onLoad(executionContext: Xrm.ExecutionContext<any, any>) {
    const bpf = XrmBpf.getProcess<BPF.LeadtoOpportunitySalesProcess>(
      executionContext.getFormContext(), BPF.ProcessId.LeadtoOpportunitySalesProcess);

    bpf.onEnterStage(Stage.propose, direction => { /* show proposal fields */ });
    bpf.onBeforeStageChange(direction => direction === "Previous" || isReadyForNextStage());

    if (bpf.isStageActive(Stage.qualify)) {
      bpf.moveTo(Stage.develop).then(result => {
        if (result !== "success") console.log(`Could not move: ${result}`);
      });
    }
  }
}
```

| Member | What it does |
| --- | --- |
| `isActive()`, `activate()` | Whether this process is the active process, and make it active |
| `getActiveStage()`, `getSelectedStage()`, `isStageActive(stage)`, `getActivePath()` | Typed stage IDs, or `null` / `[]` if another process is active |
| `moveNext()`, `movePrevious()`, `setActiveStage(stage)` | The platform methods as promises |
| `moveTo(stage)` | Moves to a stage of the active path: back with `setActiveStage`, forward with `moveNext` one stage at a time. Stops at the first result that is not `"success"` and returns it |
| `onStageChange(handler)`, `onEnterStage(stage, handler)`, `onLeaveStage(stage, handler)` | Stage change handlers that only fire for this process. Each returns a function that removes the handler |
| `onBeforeStageChange(handler)` | Runs before the stage changes; returning `false` cancels the change. Unified Interface only |

- Every method that acts on the process returns `"inactiveProcess"` without calling the platform when another process is active, so the same script can run on forms with several processes.
- IDs are compared in lowercase and without braces.
- `setActiveStage` and `moveTo` back only work for completed stages, and only when the selected stage is the active stage. Microsoft recommends calling them from `OnStageChange` or `OnStageSelected` handlers.
- The results are those of the platform, for example `"stageGate"` when a required step is empty, `"dirtyForm"` when the form has unsaved changes, or `"crossEntity"` when the next stage is on another table.
- The library uses `Promise`. The legacy web client in Internet Explorer 11 may not provide one; load a polyfill first, for example the one bundled in `dg.xrmquery.web.promise.min.js`. This was not tested in a legacy web client.
- With `legacyWebClient`, `onBeforeStageChange` is left out of `dg.xrmbpf.d.ts` and `dg.xrmbpf.js`, because the legacy web client has no `OnPreStageChange` event. Pass `Xrm.Page` where no `formContext` is available.
- The helpers work without the generated enums too: `XrmBpf.getProcess(formContext, "<process id>")` uses plain strings.
- The BPF header controls (`header_process_<field>`) were already part of the form typings.

## Querying data with XrmQuery

```ts
XrmQuery.retrieveMultiple(x => x.accounts)
  .select(x => [x.name, x.accountnumber])
  .filter(x => Filter.$in(x.statecode, [account_statecode.Active]))
  .expand(x => x.primarycontactid, x => [x.fullname])
  .promise()
  .then(accounts => accounts.forEach(a => console.log(a.name)));
```

Add `dg.xrmquery.web.min.js` (or `dg.xrmquery.web.promise.min.js` if you need a Promise polyfill) as a form library before your own script. See `content/xrmquery-web.md` for the full API.

## TypeScript compatibility

Verified: the generated typings and the test project compile with TypeScript 2.9.2 (the version the project pins) and 5.9.3. Under TypeScript 5 with `--strict`, only test-project code that is not part of the generated output fails.
