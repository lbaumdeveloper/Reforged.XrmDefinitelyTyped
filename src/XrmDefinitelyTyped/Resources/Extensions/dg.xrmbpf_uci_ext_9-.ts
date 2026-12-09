/* eslint-disable @typescript-eslint/no-namespace */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
namespace XrmBpf {
  /**
   * Called before the active stage of the process changes. Return false to cancel the stage change.
   */
  export type BeforeStageChangeHandler =
    (direction: Xrm.ProcessStageChangeDirection, context: Xrm.PreStageChangeContext) => boolean | void;

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  export interface ProcessHandle<S extends string = string> {
    /**
     * Calls the handler before the active stage of this process changes, and cancels the change if the handler returns false.
     * Only supported in Unified Interface.
     * @param handler Receives the direction and the execution context.
     */
    onBeforeStageChange(handler: BeforeStageChangeHandler): Unsubscribe;
  }

  ProcessHandle.prototype.onBeforeStageChange = function (this: ProcessHandle, handler: BeforeStageChangeHandler): Unsubscribe {
    const listener = (context?: Xrm.PreStageChangeContext) => {
      if (!context || !this.isActive()) return;
      const args = context.getEventArgs();
      if (handler(args.getDirection(), context) === false) args.preventDefault();
    };
    this.process().addOnPreStageChange(listener);
    return () => this.process().removeOnPreStageChange(listener);
  };
}
