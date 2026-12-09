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
}
