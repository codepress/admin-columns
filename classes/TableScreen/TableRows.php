<?php

declare(strict_types=1);

namespace AC\TableScreen;

use AC\Nonce;
use AC\Registerable;
use AC\Request;
use AC\RequestHandler;
use AC\Response;
use AC\TableScreen;

abstract class TableRows implements Registerable, RequestHandler
{
    private TableScreen\ListTable $table_screen;

    public function __construct(TableScreen\ListTable $table_screen)
    {
        $this->table_screen = $table_screen;
    }

    public function is_request(Request $request): bool
    {
        return $request->get('ac_action') === 'get_table_rows';
    }

    protected function get_rows(array $ids): array
    {
        $rows = [];

        // TODO: do we really need the list_table here? Or can we let the parent class handle this?
        $list_table = $this->table_screen->list_table();

        foreach ($ids as $id) {
            $rows[$id] = $list_table->render_row($id);
        }

        return $rows;
    }

    public function handle(Request $request): void
    {
        $response = new Response\Json();

        if (! (new Nonce\TableRows())->verify($request)) {
            $response->error();
        }

        $ids = $request->filter('ac_ids', [], FILTER_VALIDATE_INT, FILTER_REQUIRE_ARRAY);

        if (! $ids) {
            $response->error();
        }

        // Rows put the current URL in their links (e.g. the user edit referer), which must be the table URL
        $_SERVER['REQUEST_URI'] = remove_query_arg(
            ['ac_action', 'ac_ids', (new Nonce\TableRows())->get_name()],
            $_SERVER['REQUEST_URI']
        );

        $response->set_parameter('table_rows', $this->get_rows($ids));

        $response->success();
    }

}
