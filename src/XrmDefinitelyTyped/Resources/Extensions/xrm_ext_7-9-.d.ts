// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="..\xrm.d.ts" />
declare namespace Xrm {
  interface context {
    /**
     * Returns whether Autosave is enabled for the organization.
     *
     * @deprecated Deprecated in v9.0. Use Xrm.Utility.getGlobalContext().organizationSettings.getIsAutoSaveEnabled() instead.
     */
    getIsAutoSaveEnabled(): boolean;
  }
}
