// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="..\xrm.d.ts" />

/**
 * Declarations that only exist in Unified Interface.
 * They are left out when generating with /legacyWebClient.
 */
declare namespace Xrm {
    interface OpenFileOptions {
        /**
         * If you do not specify this parameter, by default 1 (open) is passed.
         * This parameter is only supported on Unified Interface
         */
        openMode?: OpenFileOptionsOpenMode;
    }

    interface Navigation {
        /**
         * Navigates to the specified page.
         * @param pageInput Input about the page to navigate to. The object definition changes depending on the type of page to navigate to: entity list or HTML web resource.
         * @param navigationOptions Options for navigating to a page: whether to open inline or in a dialog. If you don't specify this parameter, page is opened inline by default.
         */
        navigateTo(pageInput: EntityRecord | EntityList | WebResource | Dashboard | CustomPage, navigationOptions?: NavigationOptions): Promise<undefined>;
    }

    interface LookupOptions {
        /**
         * Decides whether to display the most recently used(MRU) item. Available only for Unified Interface.
         */
        disableMru?: boolean;
    }

    interface Utility {
        /**
         * returns an object with the input property. The input property is an object with different values depending on whether you are currently on the entity form or entity list.
         */
        getPageContext(): EntityListPageContext | EntityRecordPageContext;
    }

    interface ExternalControl {
        /**
         * Returns the content window that represents an IFRAME or web resource.
         */
        getContentWindow(): Promise<any>;
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-interface, @typescript-eslint/no-explicit-any
    interface PreProcessStatusChangeContext extends ExecutionContext<Process, any> { }

    // eslint-disable-next-line @typescript-eslint/no-empty-interface
    interface PreStageChangeContext extends ExecutionContext<Stage, PreStageChangeEventArguments> { }

    interface PreStageChangeEventArguments extends StageChangeEventArguments {
        /**
         * Cancels the stage change. The process instance stays on the original stage and the form is not saved.
         */
        preventDefault(): void;
    }

    interface ProcessModule {
        /**
         * Adds a function as an event handler for the OnPreProcessStatusChange event so that it will be called before the business process flow status changes.
         * @param handler The function to be executed when the business process flow status changes.
         *                The function will be added to the start of the event handler pipeline.
         *                The execution context is automatically passed as the first parameter to
         *                the function. See Execution context for more information.
         *                Use a reference to a named function rather than an
         *                anonymous function if you may later want to remove the
         *                event handler.
         * This client API is only supported on the Unified Client. The legacy web client does not support this client API.
         */
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        addOnPreProcessStatusChange(handler: (context?: PreProcessStatusChangeContext) => any): void;

        /**
         * Removes an event handler from the OnPreProcessStatusChange event.
         * @param handler The function to be removed from the OnPreProcessStatusChange event.
         */
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        removeOnPreProcessStatusChange(handler: (context?: PreProcessStatusChangeContext) => any): void;

        /**
         * Adds a function as an event handler for the OnPreStageChange event so that it will be called before the business process flow stage changes.
         * @param handler The function that runs before the business process flow stage changes.
         *                The function will be added to the start of the event handler pipeline.
         *                The execution context is automatically passed as the first parameter
         *                to the function. See Execution context for more information.
         *                Use a reference to a named function rather than an
         *                anonymous function if you may later want to remove the
         *                event handler.
         * This client API is only supported on the Unified Client. The legacy web client does not support this client API.
         */
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        addOnPreStageChange(handler: (context?: PreStageChangeContext) => any): void;

        /**
         * Removes an event handler from the OnPreStageChange event.
         * @param handler The function to be removed from the OnPreStageChange event.
         */
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        removeOnPreStageChange(handler: (context?: PreStageChangeContext) => any): void;
    }
}
