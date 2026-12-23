import { useNavigate, useSearch } from '@tanstack/react-router';
import { Archive, ClipboardList } from 'lucide-react';

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  PurchaseRequestArchiveState,
  purchaseRequestArchiveStateLabels,
} from '@/lib/types/purchase-request.type';

const triggerClassName =
  'h-12 flex-none gap-2 rounded-none px-5 text-sm font-medium text-foreground/60 transition-colors hover:bg-muted/60 hover:text-foreground data-selected:bg-card data-selected:font-semibold data-selected:text-primary group-data-[variant=line]/tabs-list:data-selected:bg-card data-selected:hover:bg-card after:bg-primary group-data-horizontal/tabs:after:-bottom-px group-data-horizontal/tabs:after:h-[3px] [&_svg:not([class*=size-])]:size-4';

export function PurchaseRequestArchiveTabs() {
  const search = useSearch({ from: '/(authed)/manage_/purchase-requests/' });
  const navigate = useNavigate({ from: '/manage/purchase-requests/' });

  const tab =
    search.archiveState === PurchaseRequestArchiveState.ARCHIVED
      ? PurchaseRequestArchiveState.ARCHIVED
      : PurchaseRequestArchiveState.ACTIVE;

  const handleTabChange = (value: PurchaseRequestArchiveState) => {
    void navigate({
      search: (prev) => ({
        ...prev,
        archiveState:
          value === PurchaseRequestArchiveState.ARCHIVED ? value : undefined,
        page: 1,
      }),
    });
  };

  return (
    <Tabs
      value={tab}
      onValueChange={(value) =>
        handleTabChange(value as PurchaseRequestArchiveState)
      }
      className="gap-0 border-b border-border bg-card"
    >
      <TabsList
        variant="line"
        className="w-full justify-start gap-0 rounded-none p-0 px-2 group-data-horizontal/tabs:h-auto"
      >
        <TabsTrigger
          value={PurchaseRequestArchiveState.ACTIVE}
          className={triggerClassName}
        >
          <ClipboardList />
          {
            purchaseRequestArchiveStateLabels[
              PurchaseRequestArchiveState.ACTIVE
            ]
          }
        </TabsTrigger>
        <TabsTrigger
          value={PurchaseRequestArchiveState.ARCHIVED}
          className={triggerClassName}
        >
          <Archive />
          {
            purchaseRequestArchiveStateLabels[
              PurchaseRequestArchiveState.ARCHIVED
            ]
          }
        </TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
