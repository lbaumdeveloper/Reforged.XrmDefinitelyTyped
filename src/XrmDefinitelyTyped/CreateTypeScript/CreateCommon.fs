module internal DG.XrmDefinitelyTyped.CreateCommon

open TsStringUtil

let skipNsIfEmpty (ns: Namespace) =
  match System.String.IsNullOrWhiteSpace ns.name with
  | true ->
    (ns.interfaces |> List.map interfaceToString |> List.concat)
    @ (ns.typeDecs |> List.map makeTypeDeclaration)
  | false ->
    nsToString ns



let wrapNameInNsIfAny ns =
  match System.String.IsNullOrWhiteSpace ns with
  | true -> id
  | false -> sprintf "%s.%s" ns

let wrapNamesInNsIfAny ns =
  match System.String.IsNullOrWhiteSpace ns with
  | true -> id
  | false -> List.map (wrapNameInNsIfAny ns)

/// Combines the WebExpand type arguments of each possible owner type.
/// Select and filter types are intersected, while the result type is a union, since a record is owned by exactly one of them.
let combineOwnerExpand (types: TsType list list) =
  let rec combine idx (types: TsType list list) =
    if types |> List.forall List.isEmpty then [] else
    let heads = types |> List.map List.head
    let current =
      match idx with
      | 0 -> heads.Head
      | _ when types.Head.Tail.IsEmpty -> TsType.Union heads
      | _ -> TsType.Intersection heads
    current :: combine (idx + 1) (types |> List.map List.tail)
  combine 0 types

let mergeOwnerExpand expandGrouping (vars: (Variable * string) list) =
  let owner, notOwner =
    vars
    |> List.partition (fun (_,name) -> name = "ownerid")
  
  let strippedNotOwner = notOwner |> List.map fst

  match owner.IsEmpty with
  | true -> strippedNotOwner
  | false ->
    let combinedOwner =
      let varTypes =
        owner
        |> List.fold (fun (types: TsType list list) (var,name) ->
          match var.varType with
          | None -> types
          | Some (TsType.SpecificGeneric(_,t)) -> t :: types
          | Some _ -> types
        ) []
      let varName = (fst owner.Head).name
      Variable.Create(varName, TsType.SpecificGeneric(expandGrouping, combineOwnerExpand varTypes))
    combinedOwner :: strippedNotOwner