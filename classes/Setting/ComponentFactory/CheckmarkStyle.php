<?php

declare(strict_types=1);

namespace AC\Setting\ComponentFactory;

use AC;
use AC\Expression\Specification;
use AC\Setting\Component;
use AC\Setting\ComponentBuilder;
use AC\Setting\ComponentFactory;
use AC\Setting\Config;

final class CheckmarkStyle implements ComponentFactory, InputNameAware
{
    public const DEFAULT = 'default';
    public const CIRCLE = 'circle';
    public const DOT = 'dot';
    public const YES_ONLY = 'yes_only';

    public function get_name(): string
    {
        return 'checkmark_style';
    }

    public function create(Config $config, ?Specification $conditions = null): Component
    {
        $builder = (new ComponentBuilder())
            ->set_label(__('Icon', 'codepress-admin-columns'))
            ->set_input(
                AC\Setting\Control\Input\OptionFactory::create_select(
                    $this->get_name(),
                    AC\Setting\Control\OptionCollection::from_array([
                        self::DEFAULT  => __('Checkmark and cross', 'codepress-admin-columns'),
                        self::CIRCLE   => __('Circles', 'codepress-admin-columns'),
                        self::DOT      => __('Dots', 'codepress-admin-columns'),
                        self::YES_ONLY => __('Only checkmark', 'codepress-admin-columns'),
                    ]),
                    $config->get($this->get_name(), self::DEFAULT)
                )
            );

        if ($conditions) {
            $builder->set_conditions($conditions);
        }

        return $builder->build();
    }

}
