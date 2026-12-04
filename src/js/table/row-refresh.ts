import axios from "axios";
import Cells from "./cells";
import Cell from "./cell";
import AcServices from "../modules/ac-services";
import {EventConstants} from "../constants";
import {getCellSelector} from "../helpers/table";
import {getTableConfig} from "./utils/global";
import {diffClasses, extractRowActions, normaliseCellHtml, removeRowActions} from "./row-diff";

export type RowRefreshOptions = {
    skip?: (cell: Cell) => boolean
    apply?: (cell: Cell, html: string) => void
}

export type RowRefreshResult = {
    id: number
    columns: string[]
    skipped: string[]
}

type TableRowsResponse = {
    success: boolean
    data?: {
        table_rows?: Record<number, string>
    }
}

export default class RowRefresh {

    private serverClasses: WeakMap<HTMLTableRowElement, string[]> = new WeakMap();
    private sequence: Map<number, number> = new Map();

    constructor(private cells: Cells, private services: AcServices) {
    }

    isAvailable(): boolean {
        return getTableConfig().table_rows === true;
    }

    rememberRow(row: HTMLTableRowElement): void {
        if (!this.serverClasses.has(row)) {
            this.serverClasses.set(row, Array.from(row.classList));
        }
    }

    async refresh(ids: number[], options: RowRefreshOptions = {}): Promise<RowRefreshResult[]> {
        if (!this.isAvailable() || ids.length === 0) {
            return [];
        }

        const requested = new Map<number, number>();

        ids.forEach(id => {
            const next = (this.sequence.get(id) ?? 0) + 1;
            this.sequence.set(id, next);
            requested.set(id, next);
        });

        const rows = await this.fetchRows(ids);
        const results: RowRefreshResult[] = [];

        ids.forEach(id => {
            // A newer refresh of this row is on its way; this render may be older than what it brings
            if (this.sequence.get(id) !== requested.get(id)) {
                return;
            }

            const html = rows[id];

            if (!html) {
                return;
            }

            const result = this.applyRow(id, html, options);

            if (result) {
                results.push(result);
                this.services.emitEvent(EventConstants.TABLE.ROW_REFRESHED, result);
            }
        });

        return results;
    }

    private async fetchRows(ids: number[]): Promise<Record<number, string>> {
        const nonce = getTableConfig().table_rows_nonce;

        const response = await axios.get<TableRowsResponse>(window.location.href, {
            params: {
                ac_action: 'get_table_rows',
                ac_ids: ids,
                [nonce.name]: nonce.value
            }
        });

        return response.data?.success ? (response.data.data?.table_rows ?? {}) : {};
    }

    private applyRow(id: number, html: string, options: RowRefreshOptions): RowRefreshResult | null {
        const cells = this.cells.getByID(id);
        const liveRow = cells[0]?.getRow();

        if (!liveRow) {
            return null;
        }

        const container = document.createElement('table');
        container.innerHTML = `<tbody>${html}</tbody>`;
        const newRow = container.querySelector('tr');

        if (!newRow) {
            return null;
        }

        const result: RowRefreshResult = {id, columns: [], skipped: []};

        cells.forEach(cell => {
            const newTd = newRow.querySelector(getCellSelector(cell.getName()));

            if (!newTd) {
                return;
            }

            if (options.skip && options.skip(cell)) {
                result.skipped.push(cell.getName());
                return;
            }

            if (normaliseCellHtml(newTd.innerHTML) !== normaliseCellHtml(cell.getCurrentValue())) {
                const value = removeRowActions(newTd.innerHTML);
                options.apply ? options.apply(cell, value) : cell.setValue(value);
                result.columns.push(cell.getName());
            }

            this.replaceRowActions(cell.getElement(), newTd);
        });

        this.syncRowClasses(liveRow, newRow);

        return result;
    }

    private replaceRowActions(td: HTMLElement, newTd: Element): void {
        const next = extractRowActions(newTd);

        if (next === extractRowActions(td)) {
            return;
        }

        td.querySelector('.row-actions')?.remove();

        if (next) {
            td.append(newTd.querySelector('.row-actions')!);
        }
    }

    private syncRowClasses(liveRow: HTMLTableRowElement, newRow: HTMLTableRowElement): void {
        const previous = this.serverClasses.get(liveRow) ?? Array.from(liveRow.classList);
        const next = Array.from(newRow.classList);
        const {add, remove} = diffClasses(previous, next);

        liveRow.classList.remove(...remove);
        liveRow.classList.add(...add);

        this.serverClasses.set(liveRow, next);
    }

}
