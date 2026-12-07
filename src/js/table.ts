import Table, {TableEventPayload} from "./table/table";
import Tooltips from "./modules/tooltips";
import ScreenOptionsColumns from "./table/screen-options-columns";

import {auto_init_show_more} from "./plugin/show-more";
import {EventConstants} from "./constants";
import {getIdFromTableRow, resolveTableBySelector} from "./helpers/table";
import {initAcServices} from "./helpers/admin-columns";
import {initPointers} from "./modules/ac-pointer";
import ValueModals from "./modules/value-modals";
import {initAcTooltips, initTooltipsIn, Tooltip} from "./plugin/tooltip";
import JsonViewer from "./modules/json-viewer";
import {getTableConfig, getTableTranslation} from "./table/utils/global";
import {ActionButton} from "./table/actions";
import {CONTENT_ADDED_EVENT} from "./table/content-added";

let AC_SERVICES = initAcServices();
const tableConfig = getTableConfig();
const i18n = getTableTranslation();

AC_SERVICES.registerService('tooltips', initAcTooltips);
AC_SERVICES.registerService('initPointers', initPointers);

// Everything our own JS attaches to cell content, limited to the part of the table that is new
const hydrateContent = (root: ParentNode): void => {
    auto_init_show_more(root);
    initTooltipsIn(root);

    root.querySelectorAll<HTMLElement>('.cpac_use_icons').forEach((el) => {
        el.parentElement?.querySelectorAll<HTMLElement>('.row-actions a').forEach((link) => {
            new Tooltip(link, link.innerText);
        });
    });

    root.querySelectorAll<HTMLElement>('[data-component="ac-json"]').forEach(el => {
        new JsonViewer(el);
    });
}

type TableRowCallback = (row: HTMLTableRowElement) => void;

const observeTableRows = (
    containerElement: Element,
    filterFunction: (node: HTMLElement) => boolean,
    rowCallback: TableRowCallback
) => {
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            mutation.addedNodes.forEach((node) => {
                if (node.nodeType === Node.ELEMENT_NODE) {
                    const element = node as HTMLElement;
                    if (element.tagName === 'TR' && filterFunction(element)) {
                        rowCallback(element as HTMLTableRowElement);
                    }
                }
            });
        });
    });

    observer.observe(containerElement, {
        childList: true,
        subtree: true
    });
}


document.addEventListener('DOMContentLoaded', () => {

    const table = resolveTableBySelector(tableConfig.table_id);

    initPointers();

    // Initialize the table
    if (table) {
        const TableModule = new Table(table, AC_SERVICES).init();
        AC_SERVICES.registerService('Table', TableModule);
        AC_SERVICES.registerService('ScreenOptionsColumns', new ScreenOptionsColumns(TableModule.Columns));
    }

    // Register services
    AC_SERVICES.registerService('Tooltips', new Tooltips());

    if (table) {
        observeTableRows(
            table,
            () => true, // apply to all <tr>
            (row) => {
                AC_SERVICES.getService<Table>('Table')!.addCellClasses();
                hydrateContent(row);
            }
        );
    }
});

AC_SERVICES.addListener(EventConstants.TABLE.READY, (event: TableEventPayload) => {
    hydrateContent(event.table.getElement());

    event.table.getElement().addEventListener(CONTENT_ADDED_EVENT, (e) => {
        hydrateContent(e.target as HTMLElement);
    });

    new ValueModals(event.table);

    if( tableConfig.show_edit_columns ){
        const editColumnsButtons = ActionButton
            .createLink( 'edit-columns', i18n.edit_columns, tableConfig.edit_columns_url );
        event.table.Actions?.addButton( editColumnsButtons,0 )
    }

    // Row observation
    observeTableRows(
        event.table.getElement(),
        (node) => node.classList.contains('iedit'),
        (row) => {
            row.dispatchEvent(
                new CustomEvent('updated', {
                    detail: {
                        id: getIdFromTableRow(row),
                        row
                    }
                })
            );
        }
    );

    event.table.Actions?.refresh();
});