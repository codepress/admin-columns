<?php

declare(strict_types=1);

namespace AC\Setting\ComponentFactory\FieldTypeConfigurator;

use AC\Expression\StringComparisonSpecification;
use AC\Formatter;
use AC\FormatterCollection;
use AC\Setting;
use AC\Setting\ComponentFactory\CheckmarkStyle;
use AC\Setting\ComponentFactory\FieldTypeFactoryBuilder;

class BooleanConfigurator implements FieldTypeConfigurator
{
    public const TYPE = 'checkmark';

    private CheckmarkStyle $checkmark_style;

    public function __construct(?CheckmarkStyle $checkmark_style = null)
    {
        $this->checkmark_style = $checkmark_style ?? new CheckmarkStyle();
    }

    public function get_type(): string
    {
        return self::TYPE;
    }

    public function configure(FieldTypeFactoryBuilder $builder): void
    {
        $builder
            ->add_option(self::TYPE, __('True / False', 'codepress-admin-columns'), 'choice')
            ->add_formatter(self::TYPE, function (Setting\Config $config, FormatterCollection $formatters) {
                $formatters->add(Formatter\YesNoIcon::create_from_config($config));
            })
            ->add_child_component(
                $this->checkmark_style,
                StringComparisonSpecification::equal(self::TYPE)
            );
    }
}
