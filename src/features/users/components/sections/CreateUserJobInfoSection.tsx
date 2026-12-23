import { useField } from '@tanstack/react-form';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo } from 'react';

import { Field, FieldError, FieldLabel } from '@/components/ui/field';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { departmentOptionsQueryOptions } from '@/features/departments/api';
import { positionOptionsQueryOptions } from '@/features/positions/api';
import { createUserFormDefaultValues } from '@/features/users/schemas/create-user.schema';
import { withForm } from '@/hooks/use-app-form';
import { employeeStatusLabels } from '@/lib/types/user.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const employeeStatusOptions = buildOptionsFromLabels(employeeStatusLabels);

export const CreateUserJobInfoSection = withForm({
  defaultValues: createUserFormDefaultValues,
  props: {
    disabled: false,
  },
  render: function Render({ form, disabled }) {
    const departmentsQuery = useQuery(departmentOptionsQueryOptions());
    const departments = departmentsQuery.data ?? [];

    const departmentId = useField({ form, name: 'departmentId' }).state.value;
    const positionId = useField({ form, name: 'positionId' }).state.value;
    const positionsQuery = useQuery({
      ...positionOptionsQueryOptions(departmentId),
      enabled: !!departmentId,
    });
    const positions = useMemo(
      () => positionsQuery.data ?? [],
      [positionsQuery.data],
    );
    const positionOptions = positions.map((position) => ({
      value: position.id,
      label: position.name,
    }));

    useEffect(() => {
      if (
        positionId &&
        positions.length > 0 &&
        !positions.some((position) => position.id === positionId)
      ) {
        form.setFieldValue('positionId', '');
      }
    }, [positions, positionId, form]);

    return (
      <div>
        <div className="px-4 py-4 sm:px-5">
          <h2 className="font-heading text-base font-medium text-foreground">
            Thông tin công việc
          </h2>
          <p className="text-sm text-muted-foreground">
            Phân công và tình trạng làm việc
          </p>
        </div>

        <div className="px-4 pb-5 sm:px-5">
          <div className="space-y-5">
            <form.Field name="departmentId">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0;

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs font-medium text-foreground"
                    >
                      Phòng ban <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Select
                      items={departments.map((department) => ({
                        value: department.id,
                        label: department.name,
                      }))}
                      value={
                        departmentsQuery.isPending ? '' : field.state.value
                      }
                      onValueChange={(value) => field.handleChange(value ?? '')}
                      disabled={disabled || departmentsQuery.isPending}
                    >
                      <SelectTrigger
                        id={field.name}
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                        className="h-9 w-full bg-card text-xs"
                      >
                        <SelectValue
                          placeholder={
                            departmentsQuery.isPending
                              ? 'Đang tải...'
                              : 'Chọn phòng ban'
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.length === 0 ? (
                          <div className="px-2 py-1.5 text-xs text-muted-foreground">
                            Không có dữ liệu
                          </div>
                        ) : (
                          departments.map((department) => (
                            <SelectItem
                              key={department.id}
                              value={department.id}
                              className="text-xs"
                            >
                              {department.name}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                );
              }}
            </form.Field>

            <form.Field name="positionId">
              {(field) => {
                const isInvalid =
                  field.state.meta.isTouched &&
                  field.state.meta.errors.length > 0;

                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel
                      htmlFor={field.name}
                      className="text-xs font-medium text-foreground"
                    >
                      Chức vụ <span className="text-destructive">*</span>
                    </FieldLabel>
                    <Select
                      items={positionOptions}
                      value={positionsQuery.isPending ? '' : field.state.value}
                      onValueChange={(value) => field.handleChange(value ?? '')}
                      disabled={
                        disabled || !departmentId || positionsQuery.isPending
                      }
                    >
                      <SelectTrigger
                        id={field.name}
                        onBlur={field.handleBlur}
                        aria-invalid={isInvalid}
                        className="h-9 w-full bg-card text-xs"
                      >
                        <SelectValue
                          placeholder={
                            !departmentId
                              ? 'Chọn phòng ban trước'
                              : positionsQuery.isPending
                                ? 'Đang tải...'
                                : 'Chọn chức vụ'
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {positionOptions.length === 0 ? (
                          <div className="px-2 py-1.5 text-xs text-muted-foreground">
                            Không có dữ liệu
                          </div>
                        ) : (
                          positionOptions.map((option) => (
                            <SelectItem
                              key={option.value}
                              value={option.value}
                              className="text-xs"
                            >
                              {option.label}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FieldError errors={field.state.meta.errors} />
                  </Field>
                );
              }}
            </form.Field>

            <form.AppField name="hireDate">
              {(field) => (
                <field.DateField
                  label="Ngày vào làm"
                  required
                  disabled={disabled}
                />
              )}
            </form.AppField>

            <form.AppField name="note">
              {(field) => (
                <field.TextareaField
                  label="Ghi chú"
                  placeholder="Nhập ghi chú (nếu có)"
                  disabled={disabled}
                />
              )}
            </form.AppField>

            <form.AppField name="status">
              {(field) => (
                <field.RadioPillField
                  label="Tình trạng nhân sự"
                  required
                  options={employeeStatusOptions}
                  disabled={disabled}
                />
              )}
            </form.AppField>
          </div>
        </div>
      </div>
    );
  },
});
