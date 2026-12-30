<?php

declare(strict_types=1);

namespace AC\Formatter\Date;

use AC\Exception\ValueNotFoundException;
use AC\Formatter;
use AC\Type\Value;

final class GmtToSiteTime implements Formatter
{
    public function format(Value $value): Value
    {
        $date = (string)$value;

        if (! $date || '0000-00-00 00:00:00' === $date) {
            throw ValueNotFoundException::from_id($value->get_id());
        }

        return $value->with_value(get_date_from_gmt($date));
    }

}
