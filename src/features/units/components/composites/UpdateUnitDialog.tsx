import type { ReactElement } from 'react';
import { useState } from 'react';

import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { UpdateUnitForm } from '@/features/units/components/composites/UpdateUnitForm';
import type { Unit } from '@/lib/types/unit.type';

type UpdateUnitDialogProps = {
  unit: Unit;
  trigger: ReactElement;
};

export function UpdateUnitDialog({ unit, trigger }: UpdateUnitDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-lg">
        {/* The dialog unmounts content while closed, so the form re-mounts and re-seeds
            from `unit` fresh on every open. */}
        <UpdateUnitForm
          unit={unit}
          onSuccess={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
