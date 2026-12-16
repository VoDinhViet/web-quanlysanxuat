import type { IconProps } from '@solar-icons/react';
import {
  AddCircle,
  AltArrowDown,
  BoxMinimalistic,
  FileText,
} from '@solar-icons/react';
import type { ComponentType } from 'react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

type CreateSupplyMenuItemProps = {
  to: '/manage/supplies/create' | '/manage/supplies/import';
  icon: ComponentType<IconProps>;
  iconClassName: string;
  title: string;
  description: string;
};

function CreateSupplyMenuItem({
  to,
  icon: Icon,
  iconClassName,
  title,
  description,
}: CreateSupplyMenuItemProps) {
  return (
    <DropdownMenuLinkItem to={to} className="items-start gap-3 p-2">
      <Icon className={cn('mt-0.5 size-5 shrink-0', iconClassName)} />
      <span className="flex flex-col gap-0.5">
        <span className="text-sm font-medium">{title}</span>
        <span className="text-xs text-muted-foreground">{description}</span>
      </span>
    </DropdownMenuLinkItem>
  );
}

export function CreateSupplyMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button type="button" className="text-xs">
            <AddCircle className="size-4" />
            Thêm vật tư
            <AltArrowDown className="size-3.5 opacity-70" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuGroup>
          <DropdownMenuLabel>Chọn cách tạo vật tư</DropdownMenuLabel>
          <CreateSupplyMenuItem
            to="/manage/supplies/create"
            icon={BoxMinimalistic}
            iconClassName="text-primary"
            title="Tạo vật tư mới"
            description="Nhập thông tin từng vật tư"
          />
          <CreateSupplyMenuItem
            to="/manage/supplies/import"
            icon={FileText}
            iconClassName="text-success"
            title="Nhập từ Excel"
            description="Thêm nhiều vật tư cùng lúc từ file"
          />
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
