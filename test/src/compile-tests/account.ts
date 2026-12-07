namespace Test.Account {
    export function onLoad(executionContext: Xrm.ExecutionContext<any, any>) {
        const form = <Form.account.Main.Information>executionContext.getFormContext();

        form.getAttribute("accountnumber").setValue("some-string");
        form.getAttribute("creditlimit").setValue(100);
        form.getAttribute("donotemail").setValue(true);
        form.getAttribute("address1_shippingmethodcode").setValue(account_address1_shippingmethodcode.Airborne);

        let x: undefined = form.getAttribute("doesnotexist");
    }
}
