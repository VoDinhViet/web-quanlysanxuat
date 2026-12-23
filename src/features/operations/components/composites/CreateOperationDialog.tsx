import type { ReactElement } from 'react';
import { useState } from 'react';

import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import { CreateOperationForm } from '@/features/operations/components/composites/CreateOperationForm';

type CreateOperationDialogProps = {
  trigger: ReactElement;
};

export function CreateOperationDialog({ trigger }: CreateOperationDialogProps) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-lg">
        <CreateOperationForm
          onSuccess={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
