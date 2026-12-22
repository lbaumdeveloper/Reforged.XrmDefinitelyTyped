import { expect } from 'chai';
import { suite, test, timeout } from "@testdeck/mocha";

declare var require: any;
declare var __dirname: string;

const fs = require("fs");
const os = require("os");
const path = require("path");
const ts = require("typescript");

const dtsDir = path.join(__dirname, "../../../typings-dts");

const sharedSnippets = [
    "Xrm.Page.data.entity.getId();",
    "Xrm.Page.ui.setFormNotification('Hi', 'INFO', 'id');",
    "Xrm.Navigation.openAlertDialog({ text: 'Hi' });",
    "Xrm.WebApi.retrieveRecord('account', '00000000-0000-0000-0000-000000000000', '?$select=name');",
    "Xrm.Utility.getGlobalContext().userSettings.userId;",
    "Xrm.Utility.getGlobalContext().userSettings.securityRoles;",
    "Xrm.Utility.lookupObjects({ entityTypes: ['account'] });",
    "function onLoad(ctx: Xrm.ExecutionContext<any, any>) { ctx.getFormContext().data.entity.getId(); }",
    "function onSave(ctx: Xrm.SaveEventContext<any>) { ctx.getEventArgs().preventDefault(); }",
    "Xrm.Page.data.addOnLoad((ctx?: Xrm.OnLoadEventContext) => undefined);",
    "Xrm.Page.data.process.addOnStageChange((ctx?: Xrm.StageChangeContext) => ctx && ctx.getEventArgs().getDirection());",
    "XrmBpf.getProcess(Xrm.Page, '919e14d1-6489-4852-abd0-a63a6ecaac5d').moveTo('7f5247fe-cfc3-42bc-aa77-b1d836d9b7c0');",
    "function onLoad(ctx: Xrm.ExecutionContext<any, any>) { XrmBpf.getProcess(ctx.getFormContext(), '').onEnterStage('', direction => direction); }",
];

const uciOnlySnippets = [
    "Xrm.App.addGlobalNotification({ level: 1, message: 'Hi', type: 2 });",
    "Xrm.App.sidePanes.createPane({ title: 'Pane' });",
    "Xrm.Navigation.navigateTo({ pageType: 'webresource', webresourceName: 'new_page.html' });",
    "Xrm.Utility.getPageContext();",
    "Xrm.Utility.lookupObjects({ entityTypes: ['account'], disableMru: true });",
    "Xrm.Utility.getGlobalContext().userSettings.roles.getLength();",
    "Xrm.Utility.getGlobalContext().userSettings.securityRolePrivileges.length;",
    "Xrm.Page.ui.headerSection.setBodyVisible(false);",
    "Xrm.Page.ui.footerSection.setVisible(false);",
    "Xrm.Page.data.entity.addOnPostSave(() => undefined);",
    "function onSave(ctx: Xrm.SaveEventContext<any>) { ctx.getEventArgs().preventDefaultOnError(); }",
    "function onLoad(ctx: Xrm.OnLoadEventContext) { ctx.getEventArgs().getDataLoadState(); }",
    "Xrm.Page.data.process.addOnPreStageChange((ctx?: Xrm.PreStageChangeContext) => ctx && ctx.getEventArgs().preventDefault());",
    "Xrm.Page.data.process.addOnPreProcessStatusChange(() => undefined);",
    "XrmBpf.getProcess(Xrm.Page, '').onBeforeStageChange(direction => direction === 'Next');",
];

/**
 * Compiles every snippet as its own file against the Xrm declarations generated for one client,
 * and returns the error messages reported in each snippet.
 */
function compile(client: "uci" | "legacy", snippets: string[]): string[][] {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "xdt-"));
    const files = snippets.map((snippet, i) => {
        const file = path.join(dir, `snippet${i}.ts`);
        fs.writeFileSync(file, `namespace Snippet${i} { ${snippet} }`);
        return file;
    });

    const program = ts.createProgram([path.join(dtsDir, client, "xrm.d.ts"), path.join(dtsDir, client, "dg.xrmbpf.d.ts"), ...files], {
        noEmit: true,
        strictNullChecks: true,
        types: [],
        lib: ["lib.dom.d.ts", "lib.es5.d.ts", "lib.es2015.promise.d.ts"],
    });

    return files.map(file => {
        const source = program.getSourceFile(file);
        return program.getSyntacticDiagnostics(source).concat(program.getSemanticDiagnostics(source))
            .map((d: any) => ts.flattenDiagnosticMessageText(d.messageText, "\n"));
    });
}

function expectErrors(client: "uci" | "legacy", snippets: string[], shouldFail: boolean) {
    compile(client, snippets).forEach((errors, i) => {
        if (shouldFail) expect(errors, snippets[i]).to.not.be.empty;
        else expect(errors, snippets[i]).to.deep.equal([]);
    });
}

@suite(timeout(60000))
class LegacyWebClientDeclarations {

    @test
    "APIs of both clients compile against the Unified Interface declarations"() {
        expectErrors("uci", sharedSnippets, false);
    }

    @test
    "APIs of both clients compile against the legacy web client declarations"() {
        expectErrors("legacy", sharedSnippets, false);
    }

    @test
    "Unified Interface only APIs compile against the Unified Interface declarations"() {
        expectErrors("uci", uciOnlySnippets, false);
    }

    @test
    "Unified Interface only APIs do not compile against the legacy web client declarations"() {
        expectErrors("legacy", uciOnlySnippets, true);
    }
}

@suite
class DeprecatedDeclarations {

    private read(folder: string): string {
        return fs.readFileSync(path.join(dtsDir, folder, "xrm.d.ts"), "utf8");
    }

    @test
    "APIs deprecated in 9.0 are marked as deprecated from 9.0"() {
        ["uci", "legacy"].forEach(folder => {
            const dts = this.read(folder);
            expect(dts, folder).to.contain("@deprecated Deprecated in v9.0. Use executionContext.getFormContext() instead.");
            expect(dts, folder).to.contain("@deprecated Deprecated in v9.0. Use Xrm.Navigation.openAlertDialog() instead.");
            expect(dts, folder).to.contain("@deprecated Deprecated in v9.0. Use the data property instead.");
        });
    }

    @test
    "APIs are not marked as deprecated before the version that deprecates them"() {
        const dts = this.read("v8");
        expect(dts).to.not.contain("@deprecated");
        expect(dts).to.contain("alertDialog(message: string");
    }
}
