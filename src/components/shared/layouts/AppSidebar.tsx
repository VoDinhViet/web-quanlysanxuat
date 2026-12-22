import { useQuery } from '@tanstack/react-query';
import { Link, useLocation } from '@tanstack/react-router';
import { Image } from '@unpic/react';
import { sumBy } from 'lodash-es';
import type { LucideIcon } from 'lucide-react';
import {
  BookText,
  Boxes,
  Building,
  Building2,
  ChartColumn,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  ClipboardMinus,
  Cog,
  Container,
  CreditCard,
  Factory,
  FileText,
  GitBranch,
  Layers,
  LayoutDashboard,
  PackageCheck,
  PackageMinus,
  PackagePlus,
  PackageSearch,
  ReceiptText,
  Ruler,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShoppingCart,
  Tags,
  Truck,
  Undo2,
  Upload,
  UserRound,
  Warehouse,
  Workflow,
} from 'lucide-react';
import { useMemo } from 'react';

import { Badge } from '@/components/ui/badge';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuItem,
  SidebarMenuLinkButton,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { currentPermissionsQueryOptions } from '@/features/auth/api';
import { productionExecutionOperationsQueryOptions } from '@/features/production-execution/api';
import { pendingApprovalsQueryOptions } from '@/features/reports/api';
import type { ManageRoutePath } from '@/lib/route-permissions';
import { canAccessRoute } from '@/lib/route-permissions';
import type { PendingApprovals } from '@/lib/types/report.type';
import { cn } from '@/lib/utils';

type MenuItem = {
  label: string;
  icon: LucideIcon;
  // Typed against the generated route tree — a href to a route that doesn't exist is a
  // compile error, not a silent fallback link.
  href: ManageRoutePath;
  // Số đếm "chờ duyệt" của module này trên PendingApprovals — không set thì không có badge.
  badgeKey?: keyof PendingApprovals;
  // What the red badge counts; defaults to "chờ duyệt".
  badgeLabel?: string;
  // Số đếm "cần xử lý" (không phải chờ duyệt) hiện thêm bên trái badge chính — nền primary.
  todoBadgeKey?: keyof PendingApprovals;
  todoBadgeLabel?: string;
  // Có chữ này thì số đếm "cần xử lý" hiện thành viên thuốc kèm chữ và chấm nhấp nháy, để nhân viên
  // thuộc công đoạn nhận ra việc của mình ngay; không set thì vẫn là ô số nhỏ như các menu khác.
  todoBadgeCaption?: string;
};

type MenuGroup = {
  label: string;
  items: MenuItem[];
};

const menuGroups: MenuGroup[] = [
  {
    label: 'Tổng quan',
    items: [
      { label: 'Bảng điều khiển', icon: LayoutDashboard, href: '/manage' },
    ],
  },
  {
    label: 'Quản lý bán hàng',
    items: [
      {
        label: 'Đơn hàng (SO)',
        icon: ShoppingCart,
        href: '/manage/orders',
        badgeKey: 'orders',
      },
      {
        label: 'Giao hàng (DO)',
        icon: Truck,
        href: '/manage/outbound-orders',
        badgeKey: 'outboundOrders',
      },
    ],
  },
  {
    label: 'Quản lý sản xuất',
    items: [
      {
        label: 'Lệnh sản xuất (LSX)',
        icon: Factory,
        href: '/manage/production-orders',
        badgeKey: 'productionOrders',
      },
      {
        label: 'Quản lý sản xuất',
        icon: GitBranch,
        href: '/manage/production-jobs',
      },
      {
        label: 'Thực hiện sản xuất',
        icon: Cog,
        href: '/manage/production-execution',
        todoBadgeKey: 'productionOperationsWaiting',
        todoBadgeLabel: 'chi tiết chờ làm',
        todoBadgeCaption: 'chờ làm',
      },
      {
        label: 'Phiếu lãnh vật tư',
        icon: ClipboardMinus,
        href: '/manage/inventory-requisitions',
        badgeKey: 'inventoryRequisitions',
      },
    ],
  },
  {
    label: 'Quản lý mua hàng',
    items: [
      {
        label: 'Đề xuất mua hàng',
        icon: ClipboardList,
        href: '/manage/purchase-requests',
        badgeKey: 'purchaseRequests',
        todoBadgeKey: 'purchaseRequestsToSubmit',
        todoBadgeLabel: 'đề xuất chờ gửi duyệt',
      },
      {
        label: 'Báo giá NCC (RFQ)',
        icon: FileText,
        href: '/manage/purchase-quotations',
        badgeKey: 'purchaseQuotations',
        todoBadgeKey: 'purchaseQuotationsToQuote',
        todoBadgeLabel: 'vật tư chờ báo giá',
      },
      {
        label: 'Danh mục mua hàng',
        icon: BookText,
        href: '/manage/purchase-ledger',
      },
      {
        label: 'Đơn đặt hàng NCC (PO)',
        icon: ReceiptText,
        href: '/manage/purchase-orders',
        todoBadgeKey: 'purchaseOrders',
        todoBadgeLabel: 'đơn chờ xác nhận',
        badgeKey: 'purchaseOrdersOverdue',
        badgeLabel: 'đơn trễ hạn giao',
      },
      {
        label: 'Yêu cầu thanh toán',
        icon: CreditCard,
        href: '/manage/payment-requests',
        badgeKey: 'paymentRequestsPending',
        todoBadgeKey: 'paymentRequestsToSubmit',
        todoBadgeLabel: 'yêu cầu chờ gửi đề nghị thanh toán',
      },
      {
        label: 'Trả NCC',
        icon: Undo2,
        href: '/manage/supplier-returns',
        todoBadgeKey: 'supplierReturnsToPost',
        todoBadgeLabel: 'phiếu chờ xuất trả NCC',
      },
    ],
  },
  {
    label: 'Quản lý kho',
    items: [
      {
        label: 'Nhập kho vật tư',
        icon: PackagePlus,
        href: '/manage/inventory-receipts',
        todoBadgeKey: 'inventoryReceiptsToPost',
        todoBadgeLabel: 'phiếu chờ ghi sổ',
      },
      {
        label: 'Nhập kho thành phẩm',
        icon: PackageCheck,
        href: '/manage/finished-goods-receipts',
        todoBadgeKey: 'finishedGoodsReceiptsToPost',
        todoBadgeLabel: 'phiếu thành phẩm chờ ghi sổ',
      },
      {
        label: 'Xuất kho vật tư',
        icon: PackageMinus,
        href: '/manage/inventory-issues',
        todoBadgeKey: 'inventoryIssuesToPost',
        todoBadgeLabel: 'phiếu chờ xuất kho',
      },
      {
        label: 'Xuất kho thành phẩm',
        icon: Container,
        href: '/manage/finished-goods-issues',
        todoBadgeKey: 'salesIssuesToPost',
        todoBadgeLabel: 'phiếu giao hàng chờ xuất kho',
      },
      {
        label: 'Tồn kho vật tư',
        icon: Warehouse,
        href: '/manage/inventory-supplies',
      },
      {
        label: 'Tồn kho thành phẩm',
        icon: Boxes,
        href: '/manage/inventory-products',
      },
    ],
  },
  {
    label: 'Gia công ngoài',
    items: [
      {
        label: 'Xuất đi gia công (OS-OUT)',
        icon: Send,
        href: '/manage/outsourcing-orders',
        badgeKey: 'outsourcingOrdersPending',
        todoBadgeKey: 'outsourcingOrdersToProcess',
        todoBadgeLabel: 'phiếu chờ sửa, gửi duyệt hoặc xác nhận xuất',
      },
      {
        label: 'Nhập về (OS-IN)',
        icon: Upload,
        href: '/manage/outsourcing-receipts',
      },
    ],
  },
  {
    label: 'Kiểm tra chất lượng (QC)',
    items: [
      {
        label: 'IQC',
        icon: ClipboardCheck,
        href: '/manage/iqc',
        todoBadgeKey: 'iqcToInspect',
        todoBadgeLabel: 'dòng chờ IQC',
      },
      {
        label: 'OQC',
        icon: PackageCheck,
        href: '/manage/oqc',
        todoBadgeKey: 'oqcToInspect',
        todoBadgeLabel: 'dòng chờ OQC',
      },
      {
        label: 'NCR',
        icon: ShieldAlert,
        href: '/manage/ncrs',
        badgeKey: 'ncrsPending',
        todoBadgeKey: 'ncrsToProcess',
        todoBadgeLabel: 'NCR cần xử lý',
      },
      {
        label: 'Báo cáo hàng NG',
        icon: ChartColumn,
        href: '/manage/ng-report',
      },
    ],
  },
  {
    label: 'Danh mục',
    items: [
      {
        label: 'Khách hàng',
        icon: UserRound,
        href: '/manage/business-partners',
      },
      {
        label: 'Nhà cung cấp',
        icon: Building2,
        href: '/manage/suppliers',
      },
      {
        label: 'Sản phẩm',
        icon: PackageSearch,
        href: '/manage/products',
      },
      {
        label: 'Vật tư',
        icon: Layers,
        href: '/manage/supplies',
      },
    ],
  },
  {
    label: 'Danh mục',
    items: [
      {
        label: 'Đơn vị tính',
        icon: Ruler,
        href: '/manage/settings/units',
      },
      {
        label: 'Nhóm vật tư',
        icon: Tags,
        href: '/manage/settings/item-categories',
      },
      {
        label: 'Công đoạn sản xuất',
        icon: Workflow,
        href: '/manage/settings/operations',
      },
    ],
  },
  {
    label: 'Hệ thống',
    items: [
      {
        label: 'Nhân sự',
        icon: UserRound,
        href: '/manage/users',
      },
      { label: 'Phân quyền', icon: ShieldCheck, href: '/manage/roles' },
      { label: 'Phòng ban', icon: Building, href: '/manage/departments' },
    ],
  },
];

const menuButtonClass =
  'h-9 px-3 text-sm font-medium text-sidebar-foreground/88 hover:bg-sidebar-accent hover:text-sidebar-foreground data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground data-[active=true]:shadow-[0_8px_18px_-2px_color-mix(in_oklch,var(--sidebar-primary)_45%,transparent)] data-[active=true]:[&_svg]:text-sidebar-primary-foreground dark:data-active:bg-sidebar-primary dark:data-active:text-sidebar-primary-foreground [&_svg]:size-[17px]';

export function AppSidebar() {
  const location = useLocation();
  const { data: permissions = [] } = useQuery(currentPermissionsQueryOptions);
  const { data: pendingApprovals } = useQuery(pendingApprovalsQueryOptions());

  const visibleMenuGroups = useMemo(() => {
    return menuGroups
      .map((group) => ({
        ...group,
        items: group.items.filter((item) =>
          canAccessRoute(item.href, permissions),
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [permissions]);

  return (
    <Sidebar variant="sidebar" collapsible="icon">
      <SidebarHeader className="items-center px-3 pt-7 pb-5 group-data-[collapsible=icon]:px-2 group-data-[collapsible=icon]:py-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuLinkButton
              to="/manage"
              size="lg"
              tooltip="Cơ khí Tiến Huy"
              className="h-auto w-full min-w-0 justify-center p-0 hover:bg-transparent"
            >
              <SidebarBrand />
              <span className="hidden size-10 items-center justify-center group-data-[collapsible=icon]:flex">
                <Image
                  src="/tien-huy-logo-mark-transparent.png"
                  alt="Cơ khí Tiến Huy"
                  width={28}
                  height={28}
                  className="block shrink-0 object-contain"
                  loading="eager"
                />
              </span>
            </SidebarMenuLinkButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-3 px-2.5 py-4">
        {visibleMenuGroups.map((group) => (
          <MenuGroup
            key={`${group.label}-${group.items[0]?.href}`}
            group={group}
            pathname={location.pathname}
            pendingApprovals={pendingApprovals}
          />
        ))}
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}

function SidebarBrand() {
  return (
    <span className="flex min-w-0 flex-col items-center gap-2 text-center group-data-[collapsible=icon]:hidden">
      <span className="flex size-18 items-center justify-center">
        <Image
          src="/tien-huy-logo-mark-transparent.png"
          alt="Cơ khí Tiến Huy"
          width={56}
          height={56}
          className="block shrink-0 object-contain"
          loading="eager"
        />
      </span>

      <span className="min-w-0">
        <span className="block text-sm leading-5 font-semibold tracking-tight text-sidebar-foreground">
          CƠ KHÍ TIẾN HUY
        </span>
        <span className="mt-1 block text-xs leading-4 font-medium text-sidebar-foreground/72">
          ERP - Hệ thống quản trị sản xuất
        </span>
      </span>
    </span>
  );
}

function MenuGroup({
  group,
  pathname,
  pendingApprovals,
}: {
  group: MenuGroup;
  pathname: string;
  pendingApprovals?: PendingApprovals;
}) {
  return (
    <SidebarGroup className="gap-1 p-0">
      <SidebarGroupLabel className="h-7 px-3 text-xs font-medium tracking-[0.1em] text-sidebar-foreground/68 uppercase">
        {group.label}
      </SidebarGroupLabel>

      <SidebarGroupContent>
        <SidebarMenu className="gap-0.5">
          {group.items.map((item) => (
            <MenuButton
              key={item.label}
              item={item}
              pathname={pathname}
              pendingApprovals={pendingApprovals}
            />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

function MenuButton({
  item,
  pathname,
  pendingApprovals,
}: {
  item: MenuItem;
  pathname: string;
  pendingApprovals?: PendingApprovals;
}) {
  const Icon = item.icon;
  const isActive =
    item.href === '/manage'
      ? pathname === '/manage'
      : pathname === item.href || pathname.startsWith(`${item.href}/`);
  const badgeCount = item.badgeKey
    ? (pendingApprovals?.[item.badgeKey] ?? 0)
    : 0;
  const hasBadge = badgeCount > 0;
  const badgeLabel = item.badgeLabel ?? 'chờ duyệt';
  const todoCount = item.todoBadgeKey
    ? (pendingApprovals?.[item.todoBadgeKey] ?? 0)
    : 0;
  const hasTodoBadge = todoCount > 0;
  const hasTodoCaption = hasTodoBadge && item.todoBadgeCaption !== undefined;
  const { state: sidebarState } = useSidebar();
  const hasWaitingPopper = hasTodoCaption && sidebarState !== 'collapsed';
  const tooltip = [
    item.label,
    hasBadge && `${badgeCount} ${badgeLabel}`,
    hasTodoBadge && `${todoCount} ${item.todoBadgeLabel}`,
  ]
    .filter(Boolean)
    .join(' · ');

  const menuLink = (
    <SidebarMenuLinkButton
      to={item.href}
      tooltip={tooltip}
      isActive={isActive}
      className={cn(
        menuButtonClass,
        hasBadge && 'pr-11',
        hasBadge && hasTodoBadge && 'pr-[4.5rem]',
        !hasBadge && hasTodoBadge && 'pr-11',
        hasTodoCaption && 'pr-24',
      )}
    >
      <Icon />
      <span className="min-w-0 truncate">{item.label}</span>
      {hasBadge && (
        <span className="sr-only">
          , {badgeCount} {badgeLabel}
        </span>
      )}
      {hasTodoBadge && (
        <span className="sr-only">
          , {todoCount} {item.todoBadgeLabel}
        </span>
      )}
    </SidebarMenuLinkButton>
  );

  return (
    <SidebarMenuItem>
      {hasWaitingPopper ? (
        <HoverCard>
          <HoverCardTrigger render={menuLink} />
          <HoverCardContent
            side="right"
            align="start"
            sideOffset={10}
            className="w-64"
          >
            <WaitingOperationsCard />
          </HoverCardContent>
        </HoverCard>
      ) : (
        menuLink
      )}
      {hasTodoBadge && (
        <SidebarMenuBadge
          className={cn(
            'top-2.5! h-4 min-w-4 bg-primary px-1 text-xs leading-none font-medium text-primary-foreground peer-data-active/menu-button:bg-primary-foreground peer-data-active/menu-button:text-primary',
            hasBadge ? 'right-9' : 'right-3',
            hasTodoCaption &&
              'top-2! h-5 gap-1.5 rounded-full bg-primary px-2 text-primary-foreground shadow-sm',
          )}
        >
          {hasTodoCaption && (
            <span aria-hidden className="relative flex size-1.5">
              <span className="absolute inline-flex size-full rounded-full bg-current opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex size-1.5 rounded-full bg-current" />
            </span>
          )}
          {todoCount > 99 ? '99+' : todoCount}
          {hasTodoCaption && ` ${item.todoBadgeCaption}`}
        </SidebarMenuBadge>
      )}
      {hasBadge && (
        <SidebarMenuBadge className="top-2.5! right-3 h-4 min-w-4 bg-destructive px-1 text-xs leading-none font-medium text-destructive-foreground">
          {badgeCount > 99 ? '99+' : badgeCount}
        </SidebarMenuBadge>
      )}
    </SidebarMenuItem>
  );
}

// Popper của menu "Thực hiện sản xuất": mỗi công đoạn người dùng được phân công đang có bao nhiêu
// chi tiết chờ. Chỉ gọi API khi popper mở; dùng chung query với thẻ công đoạn.
function WaitingOperationsCard() {
  const {
    data: operations = [],
    isPending,
    isError,
  } = useQuery(productionExecutionOperationsQueryOptions({}));
  const waitingOperations = operations.filter(
    (operation) => operation.waitingPartCount > 0,
  );
  const totalWaitingPartCount = sumBy(waitingOperations, 'waitingPartCount');

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <Cog className="size-4" />
        </span>
        <div className="flex min-w-0 flex-col">
          <p className="text-sm font-medium text-foreground">
            Việc đang chờ bạn
          </p>
          <p className="text-xs text-muted-foreground">
            {resolveWaitingSummary({
              isPending,
              isError,
              totalWaitingPartCount,
            })}
          </p>
        </div>
      </div>

      {isPending && <Skeleton className="h-9 w-full" />}

      {waitingOperations.length > 0 && (
        <>
          <ul className="flex flex-col gap-1 border-t border-border/60 pt-2">
            {waitingOperations.map((operation) => (
              <li key={operation.operationId}>
                <Link
                  to="/manage/production-execution"
                  search={{
                    page: 1,
                    limit: 10,
                    operationId: operation.operationId,
                    ready: true,
                  }}
                  className="group flex items-center gap-2 rounded-md px-2 py-2 text-sm transition-colors hover:bg-muted"
                >
                  <span className="min-w-0 flex-1 truncate font-medium text-foreground">
                    {operation.name}
                  </span>
                  <Badge variant="default" className="tabular-nums">
                    {operation.waitingPartCount} chi tiết
                  </Badge>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
                </Link>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Bấm một công đoạn để mở danh sách Job có chi tiết sẵn sàng.
          </p>
        </>
      )}
    </div>
  );
}

type WaitingSummaryState = {
  isPending: boolean;
  isError: boolean;
  totalWaitingPartCount: number;
};

function resolveWaitingSummary({
  isPending,
  isError,
  totalWaitingPartCount,
}: WaitingSummaryState): string {
  if (isPending) return 'Đang tải...';
  if (isError) return 'Không tải được danh sách công đoạn.';
  if (totalWaitingPartCount === 0) return 'Chưa có chi tiết nào sẵn sàng';

  return `${totalWaitingPartCount} chi tiết đã sẵn sàng làm`;
}
