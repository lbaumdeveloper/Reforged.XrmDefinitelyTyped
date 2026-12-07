module internal DG.XrmDefinitelyTyped.CreateFormScript

open IntermediateRepresentation
open Utility

let defaultNamespace = "FormScripts"

let scaffoldedFormTypes = set [ "Main"; "QuickCreate" ]

/// Returns true if a starter script should be scaffolded for the form.
let isScaffolded (form: XrmForm) =
  form.formType |> Option.exists scaffoldedFormTypes.Contains

let private formTypeName (form: XrmForm) = form.formType ?| ""

/// Fully qualified name of the generated form interface, e.g. Form.account.Main.Information.
let formInterfaceName (form: XrmForm) =
  sprintf "%s.%s" (CreateFormDts.nsName form) form.name

/// Namespace of the scaffolded script, e.g. FormScripts.account.Main.Information.
let scriptNamespace rootNs (form: XrmForm) =
  sprintf "%s.%s.%s.%s" rootNs (sanitizeString form.entityName) (formTypeName form) form.name

/// Path of the scaffolded script relative to the script folder, e.g. account/Main/Information.ts.
let scriptRelativePath (form: XrmForm) =
  sprintf "%s/%s/%s.ts" form.entityName (formTypeName form) form.name

/// Creates the lines of a starter form script with typed onLoad and onSave handlers.
/// CRM versions before 9.0 have no formContext, so the form is taken from Xrm.Page instead.
let getFormScriptLines rootNs crmVersion (form: XrmForm) =
  let ns = scriptNamespace rootNs form
  let formType = formInterfaceName form
  let formContext =
    if crmVersion .>= (9,0,0,0) then sprintf "executionContext.getFormContext() as %s" formType
    else sprintf "Xrm.Page as %s" formType

  [ sprintf "// Register %s.onLoad and %s.onSave with \"Pass execution context as first parameter\"." ns ns
    sprintf "namespace %s {" ns
    "  export function onLoad(executionContext: Xrm.ExecutionContext<any, any>): void {"
    sprintf "    const formContext = %s;" formContext
    "  }"
    ""
    "  export function onSave(executionContext: Xrm.SaveEventContext<any>): void {"
    sprintf "    const formContext = %s;" formContext
    "  }"
    "}" ]
