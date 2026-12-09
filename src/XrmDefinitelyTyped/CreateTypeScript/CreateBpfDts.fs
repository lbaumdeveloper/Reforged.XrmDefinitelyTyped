module internal DG.XrmDefinitelyTyped.CreateBpfDts

open IntermediateRepresentation
open Utility

let processIdEnumName = "ProcessId"

/// Appends a number to names that are already taken, keeping the order of the names.
let uniqueNames (reserved: Set<string>) (names: string list) =
  names
  |> List.mapFold (fun (taken: Set<string>) name ->
    let unique =
      Seq.initInfinite (fun i -> if i = 0 then name else sprintf "%s%d" name i)
      |> Seq.find (taken.Contains >> not)
    unique, taken.Add unique) reserved
  |> fst

let private orEmpty (text: string) = if isNull text then "" else text

let private docText (text: string) = (orEmpty text).Replace("*/", "*\\/")

/// Creates a const enum with string values, each with a one-line comment.
let private constEnumLines (comment: string) (name: string) (members: (string * string * string) list) =
  [ yield "  /**"
    yield sprintf "   * %s" (docText comment)
    yield "   */"
    yield sprintf "  const enum %s {" name
    for memberName, value, memberComment in members do
      yield sprintf "    /** %s */" (docText memberComment)
      yield sprintf "    %s = \"%s\"," memberName value
    yield "  }" ]

let private stageEnumLines (enumName: string, proc: XrmProcess) =
  let entities = proc.entityName :: (proc.stages |> List.map (fun s -> s.entityName)) |> List.distinct |> String.concat ", "
  let members =
    proc.stages
    |> List.map (fun s -> sanitizeString (orEmpty s.name))
    |> uniqueNames Set.empty
    |> List.zip proc.stages
    |> List.map (fun (stage, name) -> name, stage.id, sprintf "Stage \"%s\" on %s." stage.name stage.entityName)
  constEnumLines (sprintf "Stage IDs of the business process flow \"%s\" (%s)." proc.name entities) enumName members

/// Creates the BPF namespace: a const enum with the ID of every process, and per process a const enum with the IDs of its stages.
let getBpfDts (processes: XrmProcess[]) =
  let named =
    processes
    |> List.ofArray
    |> List.map (fun p -> sanitizeString (orEmpty p.name))
    |> uniqueNames (set [ processIdEnumName ])
    |> List.zip (List.ofArray processes)
    |> List.map (fun (proc, name) -> name, proc)

  let processIds =
    named |> List.map (fun (name, proc) -> name, proc.id, sprintf "%s (%s)." proc.name proc.entityName)

  [ yield "declare namespace BPF {"
    yield! constEnumLines "IDs of the business process flows." processIdEnumName processIds
    for proc in named do
      yield ""
      yield! stageEnumLines proc
    yield "}" ]
