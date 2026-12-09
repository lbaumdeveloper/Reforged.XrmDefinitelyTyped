namespace Test.Bpf {
    export function onLoad(executionContext: Xrm.ExecutionContext<any, any>) {
        const bpf = XrmBpf.getProcess<BPF.LeadtoOpportunitySalesProcess>(executionContext.getFormContext(), BPF.ProcessId.LeadtoOpportunitySalesProcess);

        const active: BPF.LeadtoOpportunitySalesProcess | null = bpf.getActiveStage();
        const path: BPF.LeadtoOpportunitySalesProcess[] = bpf.getActivePath();

        bpf.moveTo(BPF.LeadtoOpportunitySalesProcess.develop).then(result => {
            if (result === "stageGate" || result === "inactiveProcess" || result === "unreachable") console.log(result);
        });
        bpf.onEnterStage(BPF.LeadtoOpportunitySalesProcess.propose, direction => console.log(direction));
        bpf.onBeforeStageChange(direction => direction === "Next");
    }
}
