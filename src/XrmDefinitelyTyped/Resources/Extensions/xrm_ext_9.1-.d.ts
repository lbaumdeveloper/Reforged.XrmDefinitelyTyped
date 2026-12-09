// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="..\xrm.d.ts" />

declare namespace Xrm {
    let Panel: Panel;
    /**
     * Provides a method to display a web page in the side pane of model-driven apps form.
     */
    interface Panel {
        /**
         * Displays the web page represented by a URL in the static area in the side pane, which appears on all
         * pages in the model-driven apps web client.
         * @param url URL of the page to be loaded in the side pane static area.
         * @param title Title of the side pane static area.
         */
        loadPanel(url: string, title: string): Promise<undefined>;
    }
    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface LoadEventArgs { }

    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface OnLoadEventContext extends ExecutionContext<UiModule<TabCollectionBase, ControlCollectionBase, QuickViewFormCollectionBase>, LoadEventArgs> {}

    interface FormItem {
        /**
         * Sets a value that indicates whether the control is visible.
         */
        setVisible(visibility: boolean): void;

        /**
         * Return a value that indicates whether the form is currently visible
         */
        getVisible(): boolean;
    }

    /**
     * Interface for the ui of a form.
     */
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface UiModule<T extends TabCollectionBase, C extends ControlCollectionBase, Q extends QuickViewFormCollectionBase = QuickViewFormCollectionBase> {
        /**
         * Provides objects and methods to interact with the business process flow control on a form.
         * More information: formContext.ui.process
         */
        process: UiProcessModule;

        /**
         * Provides methods to access all the quick view controls and its constituent controls on the
         * model-driven apps forms when using the new form rendering engine (also called "turbo forms").
         * A quick view control is a quick view form added to a main form in model-driven apps that enables
         * you to view information about a related table record within the main form. Data in constituent
         * controls in a quick view control cannot be edited.
         * The quickForms collection provides access to all the quick view controls on a form, and supports all
         * the standard methods of the collections. See Collections) for information about the collection methods.
         *
         * You can retrieve a quick view control in the quickForms collection by using the get method by specifying
         * either the index value (integer) or name (string) of the quick view control as the argument:
         */
        quickForms: Q;

        /**
         * A tab is a group of sections on a page. It contains properties and methods to manipulate tabs
         * as well as access to sections within the tab through the sections collection.
         */
        tabs: T;
        /**
         * Sets the name of the table to be displayed on the form.
         * @param tableName Name of the table to be displayed on the form.
         */
        setFormEntityName(tableName: string): void;

        /**
         * Displays form level notifications.
         * You can display any number of notifications and they will be displayed until they are removed using clearFormNotification.
         * The height of the notification area is limited so each new message will be added to the top.
         * Users can scroll down to view older messages that have not yet been removed.
         * @param messageText The text of the notification message.
         * @param level The level of the message, which defines how the message will be displayed. Specify one of the following values:
         * ERROR : Notification will use the system error icon.
         * WARNING : Notification will use the system warning icon.
         * INFO : Notification will use the system info icon.
         * @param uniqueId A unique identifier for the message that can be used later with clearFormNotification to remove the notification.
         * returns true if the method succeeded; false otherwise.
         */
        setFormNotification(messageText: string, level: string, uniqueId: string): boolean;

        /**
         * Removes form level notifications.
         * @param uniqueId A unique identifier for the message to be cleared that was set using the setFormNotification method.
         * returns true if the method succeeded, false otherwise.
         */
        clearFormNotification(uniqueId: string): boolean;
        /**
         * Adds a function to be called on the form OnLoad event.
         * @param onLoadFunction The function to be executed on the form OnLoad event.
         * The function will be added to the bottom of the event handler pipeline.
         * The execution context is automatically passed as the first parameter to the function.
         * See Execution context for more information.
         */
        addOnLoad(onLoadFunction: (context?: OnLoadEventContext) => any): void; // eslint-disable-line @typescript-eslint/no-explicit-any
        /**
         * Removes a function from the form OnLoad event.
         * @param onLoadFunction The function to be removed from the form OnLoad event.
         */
        removeOnLoad(onLoadFunction: Function): void; // eslint-disable-line @typescript-eslint/ban-types
    }

    interface UiProcessModule {
        /**
         * Retrieves the display state for the business process control.
         * Returns "expanded" or "collapsed" on the legacy web client; returns "expanded", "collapsed", or "floating" on Unified Interface.
         */
        getDisplayState(): CollapsableDisplayState;

        /**
         * Returns a value indicating whether the business process control is visible.
         * returns true if the control is visible; false otherwise.
         */
        getVisible(): boolean;

        /**
         * Reflows the UI of the business process control. Parameters are optional
         * @param updateUI Specify true to update the UI of the process control; false otherwise.
         * @param parentStage Specify the ID of the parent stage in the GUID format.
         * @param nextStage Specify the ID of the next stage in the GUID format.
         */
        reflow(updateUI?: boolean, parentStage?: string, nextStage?: string): void;

        /**
         * Sets the display state of the business process control.
         * @param state Specify "expanded", "collapsed", or "floating". The value "floating" is not supported on the web client.
         */
        setDisplayState(state: string): void;

        /**
         * Shows or hides the business process control.
         * @param visibility Specify true to show the control; false to hide the control.
         */
        setVisible(visibility: boolean): void;
    }
    
    interface QuickViewForm<T extends TabCollectionBase, C extends ControlCollectionBase> extends PageBase<AttributeCollectionBase, T, C, QuickViewFormCollectionBase> {
        /**
         * Returns a string value that categorizes quick view controls.
         * For a quick view control, the method returns "quickform".
         * For a constituent control in a quick view control, the method returns the actual category of the control.
         */
        getControlType(): string;

        /**
         * Gets a boolean value indicating whether the control is disabled.
         * true if disabled; false otherwise.
         */
        getDisabled(): boolean;

        /**
         * Returns the label for the quick view control.
         */
        getLabel(): string;

        /**
         * Returns the name assigned to the quick view control.
         */
        getName(): string;

        /**
         * Returns a reference to the section object that contains the control.
         */
        getParent(): any; // eslint-disable-line @typescript-eslint/no-explicit-any
        // TODO figure out return type, could be something like (PageSection<Collection<QuickViewControl>>));
        /**
         * Returns a value that indicates whether the quick view control is currently visible.
         * Returns true if the control is visible; false otherwise.
         */
        getVisible(): boolean;

        /**
         * Returns whether the data binding for the constituent controls in a quick view control is complete.
         * true if the data binding for a constituent control is complete; false otherwise.
         */
        isLoaded(): boolean;

        /**
         * Refreshes the data displayed in a quick view control.
         */
        refresh(): void;

        /**
         * Sets the state of the control to either enabled or disabled.
         * @param disabled Specify true or false to disable or enable the control.
         */
        setDisabled(disabled: boolean): void;

        /**
         * Sets focus on the control.
         */
        setFocus(): void;

        /**
         * Sets the label for the quick view control.
         * @param label The new label of the quick view control.
         */
        setLabel(label: string): void;

        /**
         * Displays or hides a control.
         * @param visible Specify true or false to display or hide the control.
         */
        setVisible(visible: boolean): void;
    }

    type KBSeachControlMode = "Inline" | "Popout";

    /**
     * Interface for a KBSearchResult returned on the method getSelectedResults from the KBSearchControl.
     * All Date objects will be in the current user's time zone and format.
     */
    interface KBSearchResult {
        /**
         * The HTML markup containing the content of the article.
         */
        answer(): string;

        /**
         * The article ID in Dynamics 365.
         */
        articleId(): string;

        /**
         * The unique article ID in Dynamics 365.
         */
        articleUid(): string;

        /**
         * The date the article was created.
         */
        createdOn(): Date;

        /**
         * Indicates whether the article is associated with the parent record or not.
         */
        isAssociated(): boolean;

        /**
         * Date on which the article was last modified.
         */
        lastModifiedOn(): Date;

        /**
         * Support Portal URL of the article; blank if Portal URL option is turned off.
         */
        publicUrl(): string;

        /**
         * Indicates whether the article is in published state. True if published; otherwise False.
         */
        published(): boolean;

        /**
         * The title of the article.
         */
        question(): string;

        /**
         * The rating of the article.
         */
        rating(): number;

        /**
         * A short snippet of article content that contains the areas where the search query was hit.
         */
        searchBlurb(): string;

        /**
         * Link to the article in the Dynamics 365.
         */
        serviceDeskUri(): string;

        /**
         * The number of times an article is viewed on the portal by customers.
         */
        timesViewved(): number;
    }

    /**
     * Interface for a knowledge base search control.
     */
    interface KBSearchControl extends BaseControl {
        /**
         * Add an event handler to the PostSearch event.
         * @param functionRef The function to add.
         */
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        addOnPostSearch(functionRef: (context?: ExecutionContext<this, undefined>) => any): void;

        /**
         * Add an event handler to the OnResultOpened event.
         * @param functionRef The function to add.
         */
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        addOnResultOpened(functionRef: (context?: ExecutionContext<this, undefined>) => any): void;

        /**
         * Add an event handler to the OnSelection event.
         * @param functionRef The function to add.
         */
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        addOnSelection(functionRef: (context?: ExecutionContext<this, undefined>) => any): void;

        /**
         * Get the text used as the search criteria for the knowledge base management control.
         */
        getSearchQuery(): string;

        /**
         * Get the currently selected result of the search control; the one that is currently open.
         * @return The currently selected result.
         */
        getSelectedResults(): KBSearchResult;

        /**
         * Gets the count of results found in the search control.
         * @return The count of the search result.
         */
        getTotalResultCount(): number;

        /**
         * Opens a search result in the search control by specifying the result number.
         * @param resultNumber Numerical value specifying the result number to be opened. Required.
         * @param mode Specify "Inline" or "Popout". Optional. Defaults to "Inline".
         * @return Returns 1 if successful; 0 if unsuccessful; -1 if the specified resultNumber is not present, or if the specified mode is invalid.
         */
        openSearchResult(resultNumber: number, mode?: KBSeachControlMode): number;

        /**
         * Use this method to remove an event handler from the PostSearch event.
         * @param functionRef The function to remove.
         */
        removeOnPostSearch(functionRef: Function): void; // eslint-disable-line @typescript-eslint/ban-types

        /**
         * Remove an event handler from the OnResultOpened event.
         * @param functionRef The function to remove.
         */
        removeOnResultOpened(functionRef: Function): void; // eslint-disable-line @typescript-eslint/ban-types

        /**
         * Remove an event handler from the OnSelection event.
         * @param functionRef The function to remove.
         */
        removeOnSelection(functionRef: Function): void; // eslint-disable-line @typescript-eslint/ban-types

        /**
         * Set the text used as the search criteria for the knowledge base management control.
         * @param text The text for the search query.
         */
        setSearchQuery(text: string): void;
    }

    interface PageTab<T extends SectionCollectionBase> {
        /**
         * Collection of sections within this tab.
         */
        sections: T;

        /**
         * Adds a function to be called when the TabStateChange event occurs.
         * @param tabStateChangeFunction The function to be executed on the TabStateChange event.
         * The function will be added to the bottom of the event handler pipeline.
         * The execution context is automatically passed as the first parameter to the function.
         * See Execution context for more information.
         */
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        addTabStateChange(tabStateChangeFunction: (context?: ExecutionContext<this, any>) => any): void;

        /**
         * Removes a function to be called when the TabStateChange event occurs.
         * @param tabStateChangeFunction The function to be removed from the TabStateChange event.
         */
        removeTabStateChange(tabStateChangeFunction: Function): void; // eslint-disable-line @typescript-eslint/ban-types
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface OnRecordSelectEventContext extends ExecutionContext<UiModule<TabCollectionBase, ControlCollectionBase, QuickViewFormCollectionBase>, undefined> {
    }

    const enum WebApiOperationType {
        Action = 0,
        Function,
        CRUD,
    }

    const enum WebApiStructuralProperty {
        Unknown = 0,
        PrimitiveType,
        ComplexType,
        EnumerationType,
        Collection,
        EntityType,
    }

    interface WebApiEnumProperty {
        name: string,
        value: number,
    }

    interface WebApiParameterType {
        /**
         * The fully qualified name of the parameter type.
         */
        typeName: string,

        /**
         * The metadata for enum types.
         */
        enumProperties?: WebApiEnumProperty[],

        /**
         * The category of the parameter type.
         */
        structuralProperty: WebApiStructuralProperty
    }

    interface WebApiMetadataObject {
        /**
         * The name of the bound parameter for the action or function to execute.
         */
        boundParameter?: null | undefined | "entity",

        /**
         * Name of the action, function, or one of the following values if you are executing a CRUD request: "Create", "Retrieve", "Update", or "Delete".
         */
        operationName?: string

        /**
         * Indicates the type of operation you are executing
         */
        operationType?: WebApiOperationType,

        /**
         * The metadata for parameter types
         */
        parameterTypes: { [key: string]: WebApiParameterType }
    }

    interface WebApiRequest {
        getMetadata(): WebApiMetadataObject
    }

    type ChangeSetRequest = WebApiRequest[];

    type ExecuteMultipleRequests = (WebApiRequest | ChangeSetRequest[])[];

    interface WebApiOnline extends WebApiBase {
        /**
         * Execute a single action, function, or CRUD operation.
         * We recommend using XrmQuery instead of this interface.
         * @param request Object that will be passed to the Web API endpoint to execute an action, function, or CRUD request.
         * The object exposes a getMetadata method that lets you define the metadata for the action, function or CRUD request you want to execute.
         */
        execute(request: WebApiRequest): Promise<WebApiResponse>;

        /**
         * Execute a collection of action, function, or CRUD operations.
         * If you want to execute multiple requests in a transaction, you must pass in a change set as a parameter to this method.
         * Change sets represent a collection of operations that are executed in a transaction.
         * You can also pass in individual requests and change sets together as parameters to this method.
         * We recommend using XrmQuery instead of this interface.
         * @param requests An array of requests and changesets. Requests are the same as for execute. Changesets are arrays of requests that will be executed in transaction.
         */
        executeMultiple(requests: ExecuteMultipleRequests): Promise<WebApiResponse[]>;
    }
}
