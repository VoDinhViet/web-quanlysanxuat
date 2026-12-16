import { revalidateLogic } from '@tanstack/react-form';
import {
  useMutation,
  useQueryClient,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { useNavigate, useParams } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import { toast } from 'sonner';

import { Button, LinkButton } from '@/components/ui/button';
import { userQueryOptions } from '@/features/users/api/options';
import { updateUser } from '@/features/users/api/server-functions/update-user.api';
import { UpdateUserCredentialSection } from '@/features/users/components/sections/UpdateUserCredentialSection';
import { UpdateUserInfoSection } from '@/features/users/components/sections/UpdateUserInfoSection';
import { UpdateUserJobInfoSection } from '@/features/users/components/sections/UpdateUserJobInfoSection';
import type { UpdateUserSchema } from '@/features/users/schemas/update-user.schema';
import {
  getUpdateUserDefaultValues,
  updateUserSchema,
} from '@/features/users/schemas/update-user.schema';
import { useAppForm } from '@/hooks/use-app-form';

// Only ever rendered on the update route, so reading `userId` off the route params here
// (rather than the caller passing `user` down as a prop) is safe — unlike CreateUserForm, this
// component isn't reused on a route without that param.
export function UpdateUserForm() {
  const { userId } = useParams({
    from: '/(authed)/manage_/users_/$userId/update',
  });
  // The route loader already prefetches this — resolves synchronously off cache.
  const { data: user } = useSuspenseQuery(userQueryOptions(userId));
  const navigate = useNavigate({ from: '/manage/users/$userId/update' });
  const queryClient = useQueryClient();
  const updateUserFn = useServerFn(updateUser);
  const hasExistingCredential = user.credential != null;

  const { mutateAsync: update, isPending } = useMutation({
    mutationFn: (value: UpdateUserSchema) => updateUserFn({ data: value }),
    // Stay on the page: editing an employee is often several passes over the
    // same record, so a save is no reason to bounce back to the list. The
    // "Quay lại" button above the form is the way out.
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Đã cập nhật nhân sự');
    },
    onError: (error) => toast.error(error.message),
  });

  const form = useAppForm({
    defaultValues: getUpdateUserDefaultValues(user),
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: updateUserSchema,
    },
    onSubmit: ({ value }) => update(value).catch(() => undefined),
  });

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        if (form.state.isSubmitting) return;
        form.handleSubmit();
      }}
      noValidate
      className="space-y-6"
    >
      <section className="overflow-hidden rounded-lg bg-card shadow-card">
        <div className="border-b border-border px-4 py-3 sm:px-5">
          <LinkButton
            to="/manage/users"
            search={{ page: 1, limit: 10 }}
            variant="ghost"
            className="-ml-1.5 gap-1.5 text-muted-foreground hover:text-foreground"
            aria-label="Quay lại danh sách nhân sự"
          >
            <ArrowLeft className="size-4" />
            Quay lại
          </LinkButton>
        </div>

        <UpdateUserInfoSection form={form} disabled={isPending} />
        <div className="grid grid-cols-1 lg:grid-cols-2">
          <UpdateUserJobInfoSection form={form} disabled={isPending} />
          <UpdateUserCredentialSection
            form={form}
            disabled={isPending}
            hasExistingCredential={hasExistingCredential}
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border px-4 py-4 sm:px-5">
          <Button
            type="button"
            variant="outline"
            disabled={isPending}
            onClick={() =>
              void navigate({
                to: '/manage/users',
                search: { page: 1, limit: 10 },
              })
            }
          >
            Thoát
          </Button>
          <form.Subscribe
            selector={(state) => [state.canSubmit, state.isSubmitting]}
          >
            {([canSubmit, isSubmitting]) => (
              <Button
                type="submit"
                disabled={!canSubmit || isSubmitting || isPending}
              >
                {isSubmitting || isPending ? (
                  <>
                    <Loader2 className="animate-spin" />
                    Đang lưu
                  </>
                ) : (
                  <>
                    <Save />
                    Lưu thay đổi
                  </>
                )}
              </Button>
            )}
          </form.Subscribe>
        </div>
      </section>
    </form>
  );
}
