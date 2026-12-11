<?php

declare(strict_types=1);

namespace AC\Formatter;

use AC\Exception\ValueNotFoundException;
use AC\Formatter;
use AC\Helper\Dashicon;
use AC\Setting\ComponentFactory\CheckmarkStyle;
use AC\Setting\Config;
use AC\Type\Value;

class YesNoIcon implements Formatter
{
    private string $style;

    public function __construct(?string $style = null)
    {
        $this->style = $style ?? CheckmarkStyle::DEFAULT;
    }

    public static function create_from_config(Config $config): self
    {
        return new self((string)$config->get('checkmark_style', CheckmarkStyle::DEFAULT));
    }

    public function format(Value $value): Value
    {
        $is_yes = (bool)$value->get_value();

        if (! $is_yes && CheckmarkStyle::YES_ONLY === $this->style) {
            throw ValueNotFoundException::from_id($value->get_id());
        }

        return $value->with_value(
            $this->create_icon($is_yes)->render()
        );
    }

    private function create_icon(bool $is_yes): Dashicon
    {
        switch ($this->style) {
            case CheckmarkStyle::CIRCLE:
                return $is_yes
                    ? new Dashicon('yes-alt', 'green', __('Yes'))
                    : new Dashicon('dismiss', 'red', __('No'));
            case CheckmarkStyle::DOT:
                return $is_yes
                    ? new Dashicon('marker', 'green ac-dot', __('Yes'))
                    : new Dashicon('marker', 'light-gray ac-dot', __('No'));
            default:
                return Dashicon::yes_or_no($is_yes);
        }
    }

}
