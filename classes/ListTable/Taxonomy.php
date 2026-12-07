<?php

declare(strict_types=1);

namespace AC\ListTable;

use AC\ListTable;
use WP_Term;
use WP_Terms_List_Table;

class Taxonomy implements ListTable
{
    private WP_Terms_List_Table $table;

    private string $taxonomy;

    public function __construct(WP_Terms_List_Table $table, string $taxonomy)
    {
        $this->table = $table;
        $this->taxonomy = $taxonomy;
    }

    public function render_cell(string $column_id, $row_id): string
    {
        return (string)apply_filters("manage_{$this->taxonomy}_custom_column", '', $column_id, $row_id);
    }

    public function render_row($id): string
    {
        $term = get_term_by('id', $id, $this->taxonomy);

        if (! $term instanceof WP_Term) {
            return '';
        }

        ob_start();
        $this->table->single_row($term, $this->get_level($term));

        return (string)ob_get_clean();
    }

    // Same rule as WP_Terms_List_Table::display_rows_or_placeholder(): indent only an unsorted, unsearched hierarchy
    private function get_level(WP_Term $term): int
    {
        if (
            ! is_taxonomy_hierarchical($this->taxonomy)
            || ! empty($_REQUEST['orderby'])
            || ! empty($_REQUEST['s'])
        ) {
            return 0;
        }

        return count(get_ancestors($term->term_id, $this->taxonomy, 'taxonomy'));
    }

}
