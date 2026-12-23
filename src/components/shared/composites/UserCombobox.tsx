import { useState } from 'react';

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox';
import { useGetUserOptions } from '@/features/users/api';
import type { UserRef } from '@/lib/types/user.type';

type UserComboboxProps = {
  id?: string;
  selectedUserId?: string;
  onSelectUser: (userId?: string) => void;
  disabled?: boolean;
};

export function UserCombobox({
  id = 'user-combobox',
  selectedUserId,
  onSelectUser,
  disabled,
}: UserComboboxProps) {
  const { users, isFetching, emptyMessage, onSearchChange } =
    useGetUserOptions();
  const [selected, setSelected] = useState<UserRef | null>(null);

  const selectedUser = selectedUserId
    ? ([selected, ...users].find((user) => user?.id === selectedUserId) ?? null)
    : null;

  return (
    <div>
      <Combobox
        items={users}
        value={selectedUser}
        onValueChange={(user) => {
          setSelected(user);
          onSelectUser(user?.id);
        }}
        onInputValueChange={onSearchChange}
        itemToStringLabel={(user) => user.fullName}
        isItemEqualToValue={(user, current) => user.id === current.id}
      >
        <ComboboxInput
          id={id}
          placeholder="Tìm nhân viên..."
          disabled={disabled}
          showClear={Boolean(selectedUserId) && !disabled}
          className="w-full"
        />

        <ComboboxContent>
          <ComboboxEmpty>
            {isFetching ? 'Đang tìm...' : emptyMessage}
          </ComboboxEmpty>

          <ComboboxList>
            {users.map((user) => (
              <ComboboxItem key={user.id} value={user}>
                {user.fullName}
              </ComboboxItem>
            ))}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
