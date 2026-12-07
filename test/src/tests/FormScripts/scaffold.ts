import { expect } from 'chai';
import { suite, test } from "@testdeck/mocha";

declare var global: any;
declare var require: any;
declare var __dirname: string;

const fs = require("fs");
const path = require("path");
const ts = require("typescript");

const scriptDir = path.join(__dirname, "../../../typings/FormScripts");

function readScript(relativePath: string): string {
    return fs.readFileSync(path.join(scriptDir, relativePath), "utf8");
}

function loadScript(relativePath: string): void {
    eval.call(global, ts.transpile(readScript(relativePath)));
}

@suite
class FormScriptScaffolding {

    @test
    "scaffolds main and quick create forms in entity and form type folders"() {
        expect(fs.existsSync(path.join(scriptDir, "account/Main/Information.ts"))).to.equal(true);
        expect(fs.existsSync(path.join(scriptDir, "contact/QuickCreate/ContactQuickCreate.ts"))).to.equal(true);
    }

    @test
    "uses the same numbered names as the generated form types"() {
        expect(readScript("account/QuickCreate/Information1.ts")).to.contain("as Form.account.QuickCreate.Information1;");
    }

    @test
    "places handlers in the configured root namespace"() {
        expect(readScript("account/Main/Information.ts")).to.contain("namespace Test.Scripts.account.Main.Information {");
    }

    @test
    "handlers get the form context from the execution context"() {
        loadScript("account/Main/Information.ts");
        let calls = 0;
        const executionContext = { getFormContext: () => { calls++; return {}; } };

        global.Test.Scripts.account.Main.Information.onLoad(executionContext);
        global.Test.Scripts.account.Main.Information.onSave(executionContext);

        expect(calls).to.equal(2);
    }
}
