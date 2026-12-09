import { expect } from 'chai';
import { suite, test } from "@testdeck/mocha";
import execFile from '../utils/execfile';

execFile(__dirname + "/../../../lib/dg.xrmbpf.js");

const processId = "919E14D1-6489-4852-ABD0-A63A6ECAAC5D";
const otherProcessId = "0ffbcde4-61c1-4355-aa89-aa1d7b2b8792";
const qualify = "f99b4d48-7aad-456e-864a-8e7d543f7495";
const develop = "bfc9108c-8389-406b-9166-2c3298a2e41f";
const propose = "3a275c22-fc45-4e89-97fc-41e5ec578743";
const close = "7f5247fe-cfc3-42bc-aa77-b1d836d9b7c0";

const stage = (id: string) => <Xrm.Stage>{ getId: () => `{${id.toUpperCase()}}` };

/**
 * In-memory stand-in for formContext.data.process with a linear active path.
 */
class FakeProcess {
    activeProcessId = processId;
    path = [qualify, develop, propose, close];
    active = 0;
    gateAt = -1;
    calls: string[] = [];
    stageChange: ((context: any) => void)[] = [];
    preStageChange: ((context: any) => void)[] = [];

    getActiveProcess() { return { getId: () => this.activeProcessId }; }
    getActiveStage() { return stage(this.path[this.active]); }
    getSelectedStage() { return this.getActiveStage(); }
    getActivePath() { return { get: () => this.path.map(stage) }; }
    setActiveProcess(id: string, callback: (result: string) => void) { this.activeProcessId = id; callback("success"); }

    moveNext(callback: (result: string) => void) {
        this.calls.push("moveNext");
        if (this.active === this.gateAt) return callback("stageGate");
        if (this.active === this.path.length - 1) return callback("end");
        this.change(this.active + 1, "Next", callback);
    }

    movePrevious(callback: (result: string) => void) {
        this.calls.push("movePrevious");
        if (this.active === 0) return callback("end");
        this.change(this.active - 1, "Previous", callback);
    }

    setActiveStage(id: string, callback: (result: string) => void) {
        this.calls.push(`setActiveStage:${id}`);
        const index = this.path.indexOf(id);
        if (index < 0 || index > this.active) return callback("invalid");
        this.change(index, "Previous", callback);
    }

    addOnStageChange(handler: (context: any) => void) { this.stageChange.push(handler); }
    removeOnStageChange(handler: (context: any) => void) { this.stageChange = this.stageChange.filter(h => h !== handler); }
    addOnPreStageChange(handler: (context: any) => void) { this.preStageChange.push(handler); }
    removeOnPreStageChange(handler: (context: any) => void) { this.preStageChange = this.preStageChange.filter(h => h !== handler); }

    private change(index: number, direction: string, callback: (result: string) => void) {
        let prevented = false;
        const args = { getDirection: () => direction, getStage: () => stage(this.path[index]), preventDefault: () => { prevented = true; } };
        this.preStageChange.forEach(h => h({ getEventArgs: () => args }));
        if (prevented) return callback("preventDefault");
        this.active = index;
        this.stageChange.forEach(h => h({ getEventArgs: () => args }));
        callback("success");
    }
}

function setup() {
    const fake = new FakeProcess();
    const handle = XrmBpf.getProcess<string>(<XrmBpf.ProcessForm>{ data: { process: <any>fake } }, processId);
    return { fake, handle };
}

@suite
class XrmBpfProcessHandle {

    @test
    "compares IDs without braces and case"() {
        const { handle } = setup();
        expect(handle.isActive()).to.be.true;
        expect(handle.getActiveStage()).to.equal(qualify);
        expect(handle.isStageActive(qualify.toUpperCase())).to.be.true;
        expect(handle.getActivePath()).to.deep.equal([qualify, develop, propose, close]);
    }

    @test
    "does nothing when another process is active"() {
        const { fake, handle } = setup();
        fake.activeProcessId = otherProcessId;

        expect(handle.isActive()).to.be.false;
        expect(handle.getActiveStage()).to.be.null;
        expect(handle.getActivePath()).to.deep.equal([]);
        return Promise.all([handle.moveNext(), handle.setActiveStage(qualify), handle.moveTo(close)]).then(results => {
            expect(results).to.deep.equal(["inactiveProcess", "inactiveProcess", "inactiveProcess"]);
            expect(fake.calls).to.deep.equal([]);
        });
    }

    @test
    "activates the process"() {
        const { fake, handle } = setup();
        fake.activeProcessId = otherProcessId;
        return handle.activate().then(result => {
            expect(result).to.equal("success");
            expect(handle.isActive()).to.be.true;
        });
    }

    @test
    "moves to the next and previous stage"() {
        const { handle } = setup();
        return handle.moveNext()
            .then(result => {
                expect(result).to.equal("success");
                expect(handle.getActiveStage()).to.equal(develop);
                return handle.movePrevious();
            })
            .then(result => {
                expect(result).to.equal("success");
                expect(handle.getActiveStage()).to.equal(qualify);
            });
    }

    @test
    "moves forward to a stage one stage at a time"() {
        const { fake, handle } = setup();
        return handle.moveTo(close).then(result => {
            expect(result).to.equal("success");
            expect(handle.getActiveStage()).to.equal(close);
            expect(fake.calls).to.deep.equal(["moveNext", "moveNext", "moveNext"]);
        });
    }

    @test
    "moves back to a completed stage with setActiveStage"() {
        const { fake, handle } = setup();
        fake.active = 3;
        return handle.moveTo(`{${develop.toUpperCase()}}`).then(result => {
            expect(result).to.equal("success");
            expect(handle.getActiveStage()).to.equal(develop);
            expect(fake.calls).to.deep.equal([`setActiveStage:${develop}`]);
        });
    }

    @test
    "stops at the first move that does not succeed"() {
        const { fake, handle } = setup();
        fake.gateAt = 1;
        return handle.moveTo(close).then(result => {
            expect(result).to.equal("stageGate");
            expect(handle.getActiveStage()).to.equal(develop);
        });
    }

    @test
    "does not move to a stage outside the active path"() {
        const { fake, handle } = setup();
        return Promise.all([handle.moveTo(qualify), handle.moveTo("00000000-0000-0000-0000-000000000000")]).then(results => {
            expect(results).to.deep.equal(["success", "unreachable"]);
            expect(fake.calls).to.deep.equal([]);
        });
    }

    @test
    "calls stage change handlers with the new stage until they are removed"() {
        const { handle } = setup();
        const changes: string[] = [];
        const entered: string[] = [];
        const left: string[] = [];
        const unsubscribe = handle.onStageChange((stage, direction) => changes.push(`${direction}:${stage}`));
        handle.onEnterStage(develop, direction => entered.push(direction));
        handle.onLeaveStage(develop, stage => left.push(stage));

        return handle.moveTo(propose)
            .then(() => {
                unsubscribe();
                return handle.movePrevious();
            })
            .then(() => {
                expect(changes).to.deep.equal([`Next:${develop}`, `Next:${propose}`]);
                expect(entered).to.deep.equal(["Next", "Previous"]);
                expect(left).to.deep.equal([propose]);
            });
    }

    @test
    "cancels a stage change when the before handler returns false"() {
        const { handle } = setup();
        const unsubscribe = handle.onBeforeStageChange(direction => direction !== "Next");
        return handle.moveNext()
            .then(result => {
                expect(result).to.equal("preventDefault");
                expect(handle.getActiveStage()).to.equal(qualify);
                unsubscribe();
                return handle.moveNext();
            })
            .then(result => expect(result).to.equal("success"));
    }

    @test
    "ignores stage changes of another process"() {
        const { fake, handle } = setup();
        const changes: string[] = [];
        handle.onStageChange(stage => changes.push(stage));
        handle.onBeforeStageChange(() => false);
        fake.activeProcessId = otherProcessId;
        return new Promise<string>(resolve => fake.moveNext(resolve)).then(result => {
            expect(result).to.equal("success");
            expect(changes).to.deep.equal([]);
        });
    }
}
