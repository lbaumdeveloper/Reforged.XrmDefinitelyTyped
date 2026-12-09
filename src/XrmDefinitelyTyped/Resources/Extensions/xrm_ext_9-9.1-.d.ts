// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="..\xrm.d.ts" />

declare namespace Xrm {
    interface userSettings {
        /**
         * An array of strings that represent the GUID values of each of the security roles that the user is associated with or any teams that the user is associated with.
         *
         * @deprecated Deprecated in v9.1. Use Xrm.Utility.getGlobalContext().userSettings.roles instead (Unified Interface only).
         */
        securityRoles: string[];
    }
}
