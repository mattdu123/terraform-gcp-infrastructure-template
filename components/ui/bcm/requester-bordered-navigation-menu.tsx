'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils/cn';
import { isRouteActive } from '@/lib/utils/is-route-active';
import { Button } from '../shadcn/button';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from '../shadcn/navigation-menu';
import { Trans } from './trans';
import { requesterAccountNavigationConfig } from '@/config/requester-account-navigation.config';

export function RequesterBorderedNavigationMenu() {
  return (
    <NavigationMenu>
      <NavigationMenuList className={'relative h-full space-x-2'}>
        {requesterAccountNavigationConfig.routes.map((route, idx) => {
          if ('divider' in route && route.divider) {
            // Optionally render a divider or skip
            return <div key={idx} className="my-2 border-t" />;
          }
          if ('label' in route) {
            return (
              <NavigationMenuItem key={route.label || idx}>
                {'children' in route && route.children ? (
                  <>
                    <NavigationMenuTrigger>
                      {typeof route.label === 'string' ? (
                        <Trans i18nKey={route.label} defaults={route.label} />
                      ) : (
                        route.label
                      )}
                    </NavigationMenuTrigger>
                    <NavigationMenuContent>
                      <ul className="grid w-[300px] gap-4 p-4 bg-white rounded-md shadow-md">
                        {route.children.map((child) => (
                          <li key={child.path} className="flex flex-col">
                            <NavigationMenuLink asChild>
                              <Link
                                href={child.path}
                                className="font-medium hover:text-primary"
                              >
                                <Trans
                                  i18nKey={child.label}
                                  defaults={child.label}
                                />
                              </Link>
                            </NavigationMenuLink>
                          </li>
                        ))}
                      </ul>
                    </NavigationMenuContent>
                  </>
                ) : (
                  <Button
                    asChild
                    variant={'ghost'}
                    className="relative active:shadow-sm"
                  >
                    <Link
                      href={'path' in route ? route.path : '#'}
                      className="text-sm text-secondary-foreground/80 hover:text-secondary-foreground"
                    >
                      {typeof route.label === 'string' ? (
                        <Trans i18nKey={route.label} defaults={route.label} />
                      ) : (
                        route.label
                      )}
                    </Link>
                  </Button>
                )}
              </NavigationMenuItem>
            );
          }
          return null;
        })}
      </NavigationMenuList>
    </NavigationMenu>
  );
}

export function BorderedNavigationMenuItem(props: {
  path: string;
  label: React.ReactNode | string;
  end?: boolean | ((path: string) => boolean);
  active?: boolean;
  className?: string;
  buttonClassName?: string;
}) {
  const pathname = usePathname();

  const active = props.active ?? isRouteActive(props.path, pathname, props.end);

  return (
    <NavigationMenuItem className={props.className}>
      <Button
        asChild
        variant={'ghost'}
        className={cn('relative active:shadow-sm', props.buttonClassName)}
      >
        <Link
          href={props.path}
          className={cn('text-sm', {
            'text-secondary-foreground': active,
            'text-secondary-foreground/80 hover:text-secondary-foreground':
              !active,
          })}
        >
          {typeof props.label === 'string' ? (
            <Trans i18nKey={props.label} defaults={props.label} />
          ) : (
            props.label
          )}

          {active ? (
            <span
              className={cn(
                'absolute -bottom-2.5 left-0 h-0.5 w-full bg-primary animate-in fade-in zoom-in-90'
              )}
            />
          ) : null}
        </Link>
      </Button>
    </NavigationMenuItem>
  );
}
