namespace Test.Case {
    export function onLoad(executionContext: Xrm.ExecutionContext<any, any>) {
        const form = <Form.incident.Main.Case>executionContext.getFormContext();

        form.getControl("header_process_customerid");
        form.getControl("header_process_customerid_1");
        form.getControl("header_process_customerid_2");
        form.getControl("header_process_primarycontactid");
        form.getControl("header_process_primarycontactid_1");

        form.data.process.addOnPreStageChange(() => { console.log("addOnPreStageChange called!") });
        form.data.process.addOnPreProcessStatusChange(() => { console.log("addOnPreProcessStatusChange called!") });
    }
}
