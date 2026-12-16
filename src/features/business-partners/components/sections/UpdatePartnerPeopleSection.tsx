import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { TableEmpty } from '@/components/shared/primitives/TableEmpty';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { PartnerPersonDialog } from '@/features/business-partners/components/composites/PartnerPersonDialog';
import type { PartnerPersonInput } from '@/features/business-partners/schemas/partner-person.schema';
import { updateBusinessPartnerFormDefaultValues } from '@/features/business-partners/schemas/update-business-partner.schema';
import { withForm } from '@/hooks/use-app-form';

export const UpdatePartnerPeopleSection = withForm({
  defaultValues: updateBusinessPartnerFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form, disabled }) {
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingIndex, setEditingIndex] = useState<number | null>(null);

    return (
      <form.Field name="people" mode="array">
        {(peopleField) => {
          const people = peopleField.state.value;
          const editingPerson =
            editingIndex !== null ? (people[editingIndex] ?? null) : null;

          const openAdd = () => {
            setEditingIndex(null);
            setDialogOpen(true);
          };

          const openEdit = (index: number) => {
            setEditingIndex(index);
            setDialogOpen(true);
          };

          const handleSubmit = (value: PartnerPersonInput) => {
            if (editingIndex === null) {
              peopleField.pushValue(value);
            } else {
              peopleField.replaceValue(editingIndex, value);
            }
            setDialogOpen(false);
          };

          return (
            <div className="px-4 py-5 sm:px-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-heading text-base font-medium text-foreground">
                    Người liên hệ
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Có thể thêm nhiều người liên hệ cho khách hàng
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="border-primary/40 text-xs text-primary hover:bg-muted hover:text-primary"
                  disabled={disabled}
                  onClick={openAdd}
                >
                  <Plus className="size-4" />
                  Thêm người liên hệ
                </Button>
              </div>

              <div className="mt-4 overflow-hidden rounded-md border border-border/50 bg-card">
                <Table aria-label="Danh sách người liên hệ">
                  <TableHeader className="[&>tr]:h-12 [&>tr]:hover:bg-muted/45">
                    <TableRow>
                      <TableHead id="index" className="w-12">
                        #
                      </TableHead>
                      <TableHead id="name">Họ và tên</TableHead>
                      <TableHead id="position">Chức vụ</TableHead>
                      <TableHead id="phoneNumber">Điện thoại</TableHead>
                      <TableHead id="email">Email</TableHead>
                      <TableHead id="note">Ghi chú</TableHead>
                      <TableHead id="actions" className="w-24 text-right">
                        Thao tác
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {people.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7}>
                          <TableEmpty
                            colSpan={7}
                            title="Chưa có người liên hệ"
                            description="Bấm “Thêm người liên hệ” để thêm."
                          />
                        </TableCell>
                      </TableRow>
                    ) : (
                      people.map((person, index) => (
                        <TableRow
                          // biome-ignore lint/suspicious/noArrayIndexKey: form rows have no id, the position is their identity
                          key={index}
                          className="h-14 bg-card hover:bg-muted/25"
                        >
                          <TableCell className="text-muted-foreground">
                            {index + 1}
                          </TableCell>
                          <TableCell>{person.name}</TableCell>
                          <TableCell>{person.position || '—'}</TableCell>
                          <TableCell>{person.phoneNumber || '—'}</TableCell>
                          <TableCell>{person.email || '—'}</TableCell>
                          <TableCell className="max-w-48 truncate">
                            {person.note || '—'}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-1.5">
                              <Tooltip>
                                <TooltipTrigger
                                  render={
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="icon-sm"
                                      aria-label={`Sửa người liên hệ ${index + 1}`}
                                      className="text-muted-foreground hover:border-border hover:text-primary"
                                      disabled={disabled}
                                      onClick={() => openEdit(index)}
                                    >
                                      <Pencil className="size-3.5" />
                                    </Button>
                                  }
                                />
                                <TooltipContent>{`Sửa người liên hệ ${index + 1}`}</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger
                                  render={
                                    <Button
                                      type="button"
                                      variant="outline"
                                      size="icon-sm"
                                      aria-label={`Xóa người liên hệ ${index + 1}`}
                                      className="text-muted-foreground hover:border-destructive/30 hover:text-destructive"
                                      disabled={disabled}
                                      onClick={() =>
                                        peopleField.removeValue(index)
                                      }
                                    >
                                      <Trash2 className="size-3.5" />
                                    </Button>
                                  }
                                />
                                <TooltipContent>{`Xóa người liên hệ ${index + 1}`}</TooltipContent>
                              </Tooltip>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>

              <PartnerPersonDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                initialValue={editingPerson}
                onSubmit={handleSubmit}
              />
            </div>
          );
        }}
      </form.Field>
    );
  },
});
