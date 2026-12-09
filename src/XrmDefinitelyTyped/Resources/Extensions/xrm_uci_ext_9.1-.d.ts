// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="..\xrm.d.ts" />

/**
 * Declarations that only exist in Unified Interface.
 * They are left out when generating with /legacyWebClient.
 */
declare namespace Xrm {
    let App: App;
    interface App {
        // --------------------------------------------------------------------------------------
        //  TODO:  app app.appSidePane
        //  TODO: Xrm.app implementation of methods. interface and generation of data needs to be set up
        // --------------------------------------------------------------------------------------
        appSidePane: AppSidePane;

        sidePanes: SidePanes;

        /**
         * Displays an error, information, warning, or success notification for an app, and lets you specify actions to
         * execute based on the notification.
         * @param notification The notification object to add.
         * @return On success, returns a promise object containing a GUID value to uniquely identify the notification as described earlier in the description of the successCallback parameter.
         */
        addGlobalNotification(notification: AppNotification): Promise<string>;

        /**
         * Clears a notification in the app.
         * @param uniqueId The ID to use to clear a specific notification that was set using addGlobalNotification.
         */
        clearGlobalNotification(uniqueId: string): Promise<undefined>;
    }
    interface AppNotification {
        /**
         * Optional, lebel for action in message and function to execute when label is clicked
         */
        action?: AppAction;

        /**
         * Defines the level of notification.
         */
        level: LevelValue;
        /**
         * The message to display in the notification.
         */
        message: string;

        /**
         * Indicates whether or not the user can close or dismiss the notification.
         * If you don't specify this parameter, users can't close or dismiss the notification by default.
         */
        showCloseButton?: boolean;

        /**
         * Defines the type of notification. Currently, only a value of 2 is supported,
         * which displays a message bar at the top of the app.
         */
        type: number;
    }
    interface AppAction {
        /**
         * The label for the action in the message.
         */
        actionLabel?: string;

        /**
         *  Function reference. The function to execute when the action label is clicked.
         */
        eventHandler?: Function; // eslint-disable-line @typescript-eslint/ban-types
    }
    const enum LevelValue {
        Succes = 1,
        Error = 2,
        Warning = 3,
        Information = 4,
    }

    interface SidePaneProperties {
        /**
         * The title of the pane. Used in pane header and for tooltip.
         */
        title?: string;

        /**
         * The ID of the new pane. If the value is not passed, the ID value is auto-generated.
         */
        paneId?: string;

        /**
         * Whether the pane header will show a close button or not.
         */
        canClose?: boolean;

        /**
         * The path of the icon to show in the panel switcher control.
         */
        imageSrc?: string;

        /**
         * The width of the pane in pixels.
         */
        width?: number;

        /**
         * Hides the pane and tab.
         */
        hidden?: boolean;

        /**
         * Prevents the pane from unmounting when it is hidden.
         */
        alwaysRender?: boolean;

        /**
         * Prevents the badge from getting cleared when the pane becomes selected.
         */
        keepBadgeOnSelect?: boolean;
    }

    interface AppSidePane extends SidePaneProperties {
        /**
         * Closes the side pane and removes it from the side bar.
         */
        close(): Promise<undefined>;

        /**
         * Specify whether the pane should be selected or expanded.
         */
        select(): void;

        /**
         * Opens a page within the selected pane. This is similar to the navigateTo method.
         */
        navigate(pageInput: EntityRecord | EntityList | WebResource | Dashboard): Promise<undefined>;
    }

    const enum SidePaneState {
        Collapsed = 0,
        Expanded = 1,
    }

    interface SidePanes {
        /**
         * Provides all the information to create side panes.
         */
        createPane(paneOptions?: SidePaneOptions): Promise<AppSidePane>;

        /**
         * returns the appSidePane object
         */
        getAllPanes(): Collection<AppSidePane>;

        /**
         * returns the appSidePane object
         */
        getPane(paneId: string): AppSidePane;
        /**
         * returns the appSidePane object
         */
        getSelectedPane(): AppSidePane;

        /**
         * Returns whether the selected pane is collapsed or expanded.
         */
        state: SidePaneState
    }

    interface SidePaneOptions extends SidePaneProperties {
        /**
         *  Hides the header pane, including the title and close button. Default value is false.
         */
        hideHeader?: boolean;

        /**
         * When set to false, the created pane is not selected and leaves the existing pane selected.
         * It also does not expand the pane if collapsed.
         */
        isSelected?: boolean;
    }

    /**
     * Lookup-like type object for userSettings.roles.
     */
    interface Role {
        id: string;
        name: string;
    }

    interface userSettings {
        /**
         * Collection of lookup-like objects containing the GUID and display name of each of the security role or teams
         * that the user is associated with.
         */
        roles: Collection<Role>;

        /**
         * Returns an array of strings that represent the GUID values of each of the security role privilege that the
         * user is associated with or any teams that the user is associated with.
         */
        securityRolePrivileges: string[]

        /**
         * Returns information about the security role privileges of the current user, keyed by privilege GUID.
         */
        getSecurityRolePrivilegesInfo(): Promise<{ [privilegeId: string]: SecurityRolePrivilegeInfo }>;
    }

    interface SecurityRolePrivilegeInfo {
        id: string;
        businessUnitId: string;
        privilegeName: string;
        depth: number;
    }

    /**
     * Interface for an standard entity attribute.
     */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface Attribute<T> {
        /**
         * Sets a value for an attribute to determine whether it is valid or invalid with a message.
         */
        setIsValid(bool: boolean, message?: string): void;
    }

    const enum LoadState {
        InitialLoad = 1,
        Save = 2,
        Refresh = 3,
    }

    interface LoadEventArgs {
        /**
         * Gets the state of the data load.
         */
        getDataLoadState(): LoadState;
    }

    interface LookupTagValue extends Lookup {
        /**
         * The originating lookup field that raised the event.
         */
        fieldName: string;
    }
    // TODO make sure it works

    interface OnLookupTagClickEventArgs {
        /**
         * Gets the selected tag value.
         */
        getTagValue(): LookupTagValue;

        /**
         * Returns a value indicating whether the lookup tag click event has been canceled because the preventDefault
         * method was used in this event handler or a previous event handler.
         */
        isDefaultPrevented(): boolean;

        /**
         * Cancels the lookup tag click event, but all remaining handlers for the event will still be executed.
         */
        preventDefault(): void;
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-interface, @typescript-eslint/no-explicit-any
    interface OnLookupTagClickContext extends ExecutionContext<any, OnLookupTagClickEventArgs> { }

    interface LookupControl<T extends string> extends Control<LookupAttribute<T>> {
        /**
         * Adds an event handler to the OnLookupTagClick event.
         */
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        addOnLookupTagClick(myFunction: (context?: OnLookupTagClickContext) => any): void;

        /**
         * Removes an event handler from the OnLookupTagClick event.
         */
        // eslint-disable-next-line @typescript-eslint/ban-types
        removeOnLookupTagClick(functionRef: Function): void;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface UiModule<T extends TabCollectionBase, C extends ControlCollectionBase, Q extends QuickViewFormCollectionBase = QuickViewFormCollectionBase> {
        /**
         * Provides information on how to set the visibility of header section.
         */
        headerSection: HeaderSection;

        /**
         * Provides information on how to set the visibility of footer section.
         */
        footerSection: FooterSection;
    }

    interface HeaderSection {
        /**
         * Returns the header's body visibility.
         */
        getBodyVisible(): boolean;

        /**
         * Returns the command bar visibility.
         */
        getCommandBarVisible(): boolean;

        /**
         * Returns the tab navigator visibility.
         */
        getTabNavigatorVisible(): boolean;

        /**
         * Sets the header's body visibility.
         * @param isVisible Specify true to show the body; false to hide the body.
         */
        setBodyVisible(isVisible: boolean): void;

        /**
         * Sets the command bar visibility.
         * @param isVisible Specify true to show the command bar; false to hide the command bar.
         */
        setCommandBarVisible(isVisible: boolean): void;

        /**
         * Sets the tab navigator visibility.
         * @param isVisible Specify true to show the tab navigator; false to hide the tab navigator.
         */
        setTabNavigatorVisible(isVisible: boolean): void;
    }

    interface FooterSection {
        /**
         * Returns the footer section visibility
         * returns true if the footer section is visible; false otherwise.
         */
        getVisible(): boolean;

        /**
         * Sets the visibility of the footer section
         * @param isVisible Specify true to show the footer section; false to hide the footer section.
         */

        setVisible(isVisible: boolean): void;
    }

    interface SaveEventArgs {
        /**
         * Cancels the save operation if the event handler has a script error, returns a rejected promise for an async event handler or the operation times out.
         */
        preventDefaultOnError(): void;
    }

    interface PostSaveEventContext extends ExecutionContext<null, PostSaveEventArgs> { }

    interface PostSaveEventArgs {
        /**
         * Use this method to know information about a table being saved/updated. It returns table ID, and table name if success.
         */
        getEntityReference(): EntityReference<string>;

        /**
         * Use this method to know the error details on why a table save failed.
         */
        getSaveErrorInfo(): any | null; // TODO: Figure out proper typing

        /**
         * Use this method to know whether the OnSave operation is successful or failed.
         */
        getIsSaveSuccess(): boolean;
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface PageEntity<T extends AttributeCollectionBase> {
        /**
         * Adds a function to be called when save event has completed; either successfully or with a failure.
         * @param functionRef The function to add to the PostSave event.
         * The execution context is automatically passed as the first parameter to this function.
         */
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        addOnPostSave(functionRef: (context?: PostSaveEventContext) => any): void;
    }

    /**
     * Different Content Types
     */
    type TabsContentType = "cardSections" | "singleComponent";
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface PageTab<T extends SectionCollectionBase> {
        /**
         * Returns the content type.
         * only supported on unified interface
         * Returns "cardSections" or "singleComponent".
         */
        getContentType(): TabsContentType;

        /**
         * Sets the content type.
         * only supported on unified interface
         * @param contentType Defines the content type. It has the following parameters:
         * cardSections: The default tab behavior.
         * singleComponent: Maximizes the content of the first component in the tab.
         */
        setContentType(contentType: TabsContentType): void;
    }
}
