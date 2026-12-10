<?php

declare(strict_types=1);

namespace Plugin\let_it_snow;

use JTL\Events\Dispatcher;
use JTL\Plugin\Bootstrapper;
use JTL\Shop;

/**
 * Appends the react-let-it-snow script (bundled in frontend/js, no CDN) to <body> on shop pages,
 * with the admin settings as data-* attributes.
 */
final class Bootstrap extends Bootstrapper
{
    private const THEMES   = ['auto', 'icy', 'candy-cane', 'gold'];
    private const CONTROLS = ['menu', 'bar', 'false'];
    private const SEASONS  = ['always', 'december', 'winter', 'new-year'];
    private const EXTRAS   = ['santa', 'countdown', 'icicles', 'snowman', 'lights'];

    private const MIN_COUNT     = 1;
    private const MAX_COUNT     = 300;
    private const DEFAULT_COUNT = 90;

    public function boot(Dispatcher $dispatcher): void
    {
        parent::boot($dispatcher);
        if (!Shop::isFrontend()) {
            return;
        }
        $dispatcher->listen('shop.hook.' . \HOOK_SMARTY_OUTPUTFILTER, function (array $args): void {
            if ($this->setting('snow_enabled') !== 'Y') {
                return;
            }
            $args['document']->find('body')->append($this->scriptTag());
        });
    }

    private function scriptTag(): string
    {
        $src   = $this->getPlugin()->getPaths()->getFrontendURL() . 'js/snow.global.js';
        $count = \is_numeric($this->setting('snow_count')) ? (int) $this->setting('snow_count') : self::DEFAULT_COUNT;

        $attrs = [
            'data-theme'    => self::pick($this->setting('snow_theme'), self::THEMES),
            'data-controls' => self::pick($this->setting('snow_controls'), self::CONTROLS),
            'data-season'   => self::pick($this->setting('snow_season'), self::SEASONS),
            'data-count'    => (string) \max(self::MIN_COUNT, \min(self::MAX_COUNT, $count)),
        ];
        foreach (self::EXTRAS as $name) {
            $attrs['data-' . $name] = $this->setting('snow_' . $name) === 'Y' ? 'true' : 'false';
        }

        $html = '<script defer src="' . \htmlspecialchars($src, \ENT_QUOTES) . '"';
        foreach ($attrs as $key => $value) {
            $html .= ' ' . $key . '="' . \htmlspecialchars($value, \ENT_QUOTES) . '"';
        }

        return $html . '></script>';
    }

    private function setting(string $name): string
    {
        return (string) $this->getPlugin()->getConfig()->getValue($name);
    }

    /** Only known values reach the page; anything else falls back to the first (default) option. */
    private static function pick(string $value, array $allowed): string
    {
        return \in_array($value, $allowed, true) ? $value : $allowed[0];
    }
}
