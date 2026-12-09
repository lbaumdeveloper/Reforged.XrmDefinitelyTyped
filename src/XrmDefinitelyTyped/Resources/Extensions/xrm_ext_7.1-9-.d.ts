// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="..\xrm.d.ts" />
declare namespace Xrm {
  interface context {
    /**
     * Returns the difference between the local time and Coordinated Universal Time (UTC).
     *
     * @deprecated Deprecated in v9.0. Use Xrm.Utility.getGlobalContext().userSettings.getTimeZoneOffsetMinutes() instead.
     */
    getTimeZoneOffsetMinutes(): number;
  }

  interface GridRow<T extends string> {
    /**
     * Returns the GridRowData for the GridRow.
     *
     * @deprecated Deprecated in v9.0. Use the data property instead.
     */
    getData(): GridRowData<T>;
  }

  interface GridRowData<T extends string> {
    /**
     * Returns the GridEntity for the GridRowData.
     *
     * @deprecated Deprecated in v9.0. Use the entity property instead.
     */
    getEntity(): GridEntity<T>;
  }
}
