/* eslint-disable @typescript-eslint/no-namespace */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
namespace XrmBpf {
  /**
   * Any form that exposes the business process flow, such as formContext or Xrm.Page.
   */
  export interface ProcessForm {
    data: { process: Xrm.ProcessModule };
  }

  /**
   * Returned instead of calling the platform when another business process flow is active.
   */
  export type InactiveProcess = "inactiveProcess";

  export type MoveResult = Xrm.ProcessStageMoveAnswer | InactiveProcess;
  export type SetStageResult = Xrm.ProcessStageSetAnswer | InactiveProcess;
  export type MoveToResult = MoveResult | SetStageResult;
  export type ActivateResult = "success" | "invalid";

  /**
   * Called after the active stage of the process changed.
   */
  export type StageChangeHandler<S extends string> =
    (stage: S, direction: Xrm.ProcessStageChangeDirection, context: Xrm.StageChangeContext) => void;

  /**
   * Removes the event handler it was returned for.
   */
  export type Unsubscribe = () => void;

  /**
   * Returns a GUID in lowercase and without braces, so IDs from the form and from the generated typings compare equal.
   * @param id The GUID to normalize.
   */
  export function normalizeId(id: string): string {
    return id.replace(/[{}]/g, "").toLowerCase();
  }

  /**
   * Returns typed helpers for one business process flow on a form.
   * @param form The form, for example executionContext.getFormContext() or Xrm.Page in the legacy web client.
   * @param processId The ID of the process, for example BPF.ProcessId.Lead_to_Opportunity_Sales_Process.
   */
  export function getProcess<S extends string = string>(form: ProcessForm, processId: string): ProcessHandle<S> {
    return new ProcessHandle<S>(form, processId);
  }

  /**
   * Typed helpers for one business process flow. Stages are identified by their ID, for example
   * BPF.Lead_to_Opportunity_Sales_Process.develop, and methods that act on the process do nothing
   * and return "inactiveProcess" when another process is active.
   */
  export class ProcessHandle<S extends string = string> {
    readonly processId: string;

    constructor(private readonly form: ProcessForm, processId: string) {
      this.processId = normalizeId(processId);
    }

    /**
     * Returns true if this process is the active process on the form.
     */
    isActive(): boolean {
      const active = this.process().getActiveProcess();
      return !!active && normalizeId(active.getId()) === this.processId;
    }

    /**
     * Makes this process the active process on the form.
     */
    activate(): Promise<ActivateResult> {
      return new Promise<ActivateResult>(resolve => this.process().setActiveProcess(this.processId, resolve));
    }

    /**
     * Returns the ID of the active stage, or null if this process is not active.
     */
    getActiveStage(): S | null {
      return this.isActive() ? stageId<S>(this.process().getActiveStage()) : null;
    }

    /**
     * Returns the ID of the stage the user selected, or null if this process is not active.
     */
    getSelectedStage(): S | null {
      return this.isActive() ? stageId<S>(this.process().getSelectedStage()) : null;
    }

    /**
     * Returns true if this process is active and the given stage is its active stage.
     * @param stage The ID of the stage.
     */
    isStageActive(stage: S): boolean {
      return this.getActiveStage() === normalizeId(stage);
    }

    /**
     * Returns the IDs of the stages in the active path, in order, or an empty array if this process is not active.
     */
    getActivePath(): S[] {
      if (!this.isActive()) return [];
      return this.process().getActivePath().get().map(stage => stageId<S>(stage) as S);
    }

    /**
     * Moves to the next stage.
     */
    moveNext(): Promise<MoveResult> {
      if (!this.isActive()) return Promise.resolve<MoveResult>("inactiveProcess");
      return new Promise<MoveResult>(resolve => this.process().moveNext(resolve));
    }

    /**
     * Moves to the previous stage.
     */
    movePrevious(): Promise<MoveResult> {
      if (!this.isActive()) return Promise.resolve<MoveResult>("inactiveProcess");
      return new Promise<MoveResult>(resolve => this.process().movePrevious(resolve));
    }

    /**
     * Makes a completed stage the active stage.
     * @param stage The ID of the stage.
     */
    setActiveStage(stage: S): Promise<SetStageResult> {
      if (!this.isActive()) return Promise.resolve<SetStageResult>("inactiveProcess");
      return new Promise<SetStageResult>(resolve => this.process().setActiveStage(normalizeId(stage), resolve));
    }

    /**
     * Moves to the given stage of the active path: back with setActiveStage, or forward one stage at a time with moveNext.
     * Stops at the first move that does not succeed and returns its result, or "unreachable" if the stage is not in the active path.
     * @param stage The ID of the stage.
     */
    moveTo(stage: S): Promise<MoveToResult> {
      if (!this.isActive()) return Promise.resolve<MoveToResult>("inactiveProcess");

      const target = normalizeId(stage);
      const path = this.getActivePath() as string[];
      const targetIndex = path.indexOf(target);
      const activeIndex = path.indexOf(this.getActiveStage() as string);

      if (targetIndex < 0 || activeIndex < 0) return Promise.resolve<MoveToResult>("unreachable");
      if (targetIndex === activeIndex) return Promise.resolve<MoveToResult>("success");
      if (targetIndex < activeIndex) return this.setActiveStage(stage);

      const step = (remaining: number): Promise<MoveToResult> =>
        this.moveNext().then<MoveToResult>(result => {
          if (result !== "success" || this.isStageActive(stage)) return result;
          return remaining > 1 ? step(remaining - 1) : "unreachable";
        });
      return step(targetIndex - activeIndex);
    }

    /**
     * Calls the handler after the active stage of this process changed.
     * @param handler Receives the ID of the new active stage, the direction and the execution context.
     */
    onStageChange(handler: StageChangeHandler<S>): Unsubscribe {
      const listener = (context?: Xrm.StageChangeContext) => {
        const stage = this.getActiveStage();
        if (context && stage !== null) handler(stage, context.getEventArgs().getDirection(), context);
      };
      this.process().addOnStageChange(listener);
      return () => this.process().removeOnStageChange(listener);
    }

    /**
     * Calls the handler after the given stage of this process became the active stage.
     * @param stage The ID of the stage.
     * @param handler Receives the direction and the execution context.
     */
    onEnterStage(stage: S, handler: (direction: Xrm.ProcessStageChangeDirection, context: Xrm.StageChangeContext) => void): Unsubscribe {
      const target = normalizeId(stage);
      return this.onStageChange((active, direction, context) => {
        if (active === target) handler(direction, context);
      });
    }

    /**
     * Calls the handler after the given stage of this process stopped being the active stage.
     * @param stage The ID of the stage.
     * @param handler Receives the ID of the new active stage, the direction and the execution context.
     */
    onLeaveStage(stage: S, handler: StageChangeHandler<S>): Unsubscribe {
      const target = normalizeId(stage);
      let previous = this.getActiveStage();
      return this.onStageChange((active, direction, context) => {
        const left = previous === target && active !== target;
        previous = active;
        if (left) handler(active, direction, context);
      });
    }

    /**
     * @internal
     */
    process(): Xrm.ProcessModule {
      return this.form.data.process;
    }
  }

  /**
   * @internal
   */
  export function stageId<S extends string>(stage: Xrm.Stage | null | undefined): S | null {
    return stage ? normalizeId(stage.getId()) as S : null;
  }
}
