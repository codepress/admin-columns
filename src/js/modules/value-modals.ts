import ValueModalComponent from "../components/ValueModal.svelte";
import {ValueModalItem, ValueModalItemCollection} from "../types/admin-columns";
import Table from "../table/table";
import {sanitizeUrl} from "../helpers/url";

const LINK_SELECTOR = 'td [data-modal-value], th [data-modal-value]';

export default class ValueModals {

    component: any = null;
    container: HTMLElement | null = null;

    constructor(private table: Table) {
        // Delegated, so links placed after page load open a modal too
        this.table.getElement().addEventListener('click', (e) => {
            const link = (e.target as HTMLElement).closest<HTMLElement>('[data-modal-value]');

            if (!link || !link.closest('td, th')) {
                return;
            }

            const item = this.createItem(link);

            if (!item) {
                return;
            }

            e.preventDefault();

            this.open(this.getColumnItems(item.columnName), item.objectId);
        });
    }

    private createItem(link: HTMLElement): ValueModalItem | null {
        const cell = this.table.Cells.getByElement(link.closest<HTMLElement>('td, th')!);

        if (!cell) {
            return null;
        }

        const params = link.dataset.modalParams ?? null;

        return {
            element: link,
            editLink: sanitizeUrl(link.dataset.modalEditLink ?? ''),
            downloadLink: sanitizeUrl(link.dataset.modalDownloadLink ?? ''),
            viewLink: sanitizeUrl(link.dataset.modalViewLink ?? ''),
            title: link.dataset.modalTitle ?? null,
            view: link.dataset.view ?? '',
            columnName: cell.getName(),
            objectId: cell.getObjectID(),
            params: params ? JSON.parse(params) : {}
        };
    }

    private getColumnItems(columnName: string): ValueModalItemCollection {
        const items: ValueModalItemCollection = [];

        this.table.getElement().querySelectorAll<HTMLElement>(LINK_SELECTOR).forEach(link => {
            const item = this.createItem(link);

            if (item && item.columnName === columnName) {
                items.push(item);
            }
        });

        return items;
    }

    open(items: ValueModalItemCollection, objectId: number): void {
        this.destroyComponent();

        const element = document.createElement('div');
        document.body.appendChild(element);
        this.container = element;

        this.component = new ValueModalComponent({
            target: element,
            props: {
                items,
                objectId,
                destroyHandler: () => this.destroyComponent()
            }
        });
    }

    private destroyComponent() {
        if (this.component !== null) {
            this.component.$destroy();
            this.component = null;
        }
        if (this.container !== null) {
            this.container.remove();
            this.container = null;
        }
    }
}
