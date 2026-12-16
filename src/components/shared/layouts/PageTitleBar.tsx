import { Gallery } from '@solar-icons/react';
import { useQuery } from '@tanstack/react-query';
import { ChevronDown, LogOut, Menu } from 'lucide-react';
import { Fragment } from 'react';
import { ThemeToggle } from '@/components/shared/layouts/ThemeToggle';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSidebar } from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { currentUserQueryOptions, useLogout } from '@/features/auth/api';
import { resolveThumbnailUrl } from '@/lib/file-url';
import type { FileRouteTypes } from '@/routeTree.gen';

export type PageTitleBreadcrumb = {
  label: string;
  // Typed against the generated route tree — see AppSidebar.tsx's MenuItem.href for why. A
  // href-less, non-last crumb renders as plain text (a group label, not a link) below.
  href?: FileRouteTypes['to'];
  params?: Record<string, string>;
};

type PageTitleBarProps = {
  title: string;
  breadcrumbs: PageTitleBreadcrumb[];
};

type PageBreadcrumbsProps = {
  breadcrumbs: PageTitleBreadcrumb[];
};

function PageBreadcrumbs({ breadcrumbs }: PageBreadcrumbsProps) {
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbs.map((breadcrumb, index) => {
          const isLast = index === breadcrumbs.length - 1;

          return (
            <Fragment key={breadcrumb.href ?? breadcrumb.label}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage>{breadcrumb.label}</BreadcrumbPage>
                ) : breadcrumb.href ? (
                  <BreadcrumbLink
                    to={breadcrumb.href}
                    params={breadcrumb.params}
                  >
                    {breadcrumb.label}
                  </BreadcrumbLink>
                ) : (
                  <span>{breadcrumb.label}</span>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </Fragment>
          );
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

type UserMenuProps = {
  isLoggingOut: boolean;
  onLogout: () => void;
};

export function UserMenu({ isLoggingOut, onLogout }: UserMenuProps) {
  // Reads the profile the `(authed)` beforeLoad already cached — no extra fetch.
  const profileQuery = useQuery(currentUserQueryOptions);

  if (profileQuery.isPending) {
    return (
      <div className="flex items-center gap-3 px-1.5 py-1">
        <Skeleton className="size-10 shrink-0 rounded-full" />
        <span className="hidden min-w-0 flex-col gap-1.5 lg:flex">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-3 w-16" />
        </span>
      </div>
    );
  }

  const profile = profileQuery.data;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            className="h-auto gap-3 px-1.5 py-1"
            aria-label="Tài khoản người dùng"
          >
            <Avatar className="size-10">
              {profile?.avatar && (
                <AvatarImage
                  src={resolveThumbnailUrl(profile.avatar)}
                  alt={profile.fullName ?? '--'}
                />
              )}
              <AvatarFallback className="bg-muted">
                <Gallery className="size-5 text-muted-foreground" />
              </AvatarFallback>
            </Avatar>

            <span className="hidden min-w-0 text-left lg:block">
              <span className="block truncate text-sm leading-tight font-medium">
                {profile?.fullName ?? '--'}
              </span>
              {profile?.role?.name && (
                <span className="block truncate text-xs leading-tight text-muted-foreground">
                  {profile.role.name}
                </span>
              )}
            </span>

            <ChevronDown className="size-4 text-muted-foreground" />
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        <div className="flex items-start gap-3 px-2 py-1.5">
          <Avatar className="size-10">
            {profile?.avatar && (
              <AvatarImage
                src={resolveThumbnailUrl(profile.avatar)}
                alt={profile.fullName ?? '--'}
              />
            )}
            <AvatarFallback className="bg-muted">
              <Gallery className="size-5 text-muted-foreground" />
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 space-y-1">
            <p className="truncate text-sm leading-tight font-medium">
              {profile?.fullName ?? '--'}
            </p>
            {profile?.username && (
              <p className="truncate text-xs leading-tight text-muted-foreground">
                @{profile.username}
              </p>
            )}
            {profile?.email && (
              <p className="truncate text-xs leading-tight text-muted-foreground">
                {profile.email}
              </p>
            )}
            {profile?.role?.name && (
              <Badge variant="secondary" className="mt-1 max-w-full">
                <span className="truncate">{profile.role.name}</span>
              </Badge>
            )}
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          disabled={isLoggingOut}
          onClick={onLogout}
        >
          <LogOut />
          Đăng xuất
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function PageTitleBar({ title, breadcrumbs }: PageTitleBarProps) {
  const { toggleSidebar } = useSidebar();
  const { mutate: logout, isPending: isLoggingOut } = useLogout();

  return (
    <header className="flex min-h-22 w-full items-center justify-between gap-4 bg-card px-4 py-4 text-card-foreground shadow-card sm:px-6">
      <div className="flex min-w-0 items-center gap-4">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          aria-label="Mở hoặc thu gọn thanh điều hướng"
        >
          <Menu />
        </Button>

        <div className="min-w-0 space-y-2">
          <h1 className="truncate text-xl leading-6 font-semibold capitalize sm:text-2xl">
            {title}
          </h1>

          <PageBreadcrumbs breadcrumbs={breadcrumbs} />
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-4">
        <ThemeToggle />

        <UserMenu isLoggingOut={isLoggingOut} onLogout={() => logout()} />
      </div>
    </header>
  );
}
