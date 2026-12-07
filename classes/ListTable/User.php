<?php

declare(strict_types=1);

namespace AC\ListTable;

use AC\ListTable;
use WP_Users_List_Table;

class User implements ListTable
{
    private WP_Users_List_Table $table;

    public function __construct(WP_Users_List_Table $table)
    {
        $this->table = $table;
    }

    public function render_cell(string $column_id, $row_id): string
    {
        return (string)apply_filters('manage_users_custom_column', '', $column_id, $row_id);
    }

    public function render_row($id): string
    {
        $user = get_userdata($id);

        if (! $user) {
            return '';
        }

        $post_counts = count_many_users_posts([$user->ID]);

        return (string)$this->table->single_row($user, '', '', (int)($post_counts[$user->ID] ?? 0));
    }

}
