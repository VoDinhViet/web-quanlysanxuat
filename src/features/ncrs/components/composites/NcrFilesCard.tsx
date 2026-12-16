import { useQueryClient } from '@tanstack/react-query';
import { useServerFn } from '@tanstack/react-start';

import { DocumentFilesCard } from '@/components/shared/composites/DocumentFilesCard';
import { updateNcrFiles } from '@/features/ncrs/api/server-functions/update-ncr-files.api';
import { UploadType } from '@/lib/types/file.type';
import type { NcrDetail } from '@/lib/types/ncr.type';
import { NcrStatus } from '@/lib/types/ncr.type';

type NcrFilesCardProps = {
  ncr: Pick<NcrDetail, 'id' | 'status' | 'files'>;
};

export function NcrFilesCard({ ncr }: NcrFilesCardProps) {
  const queryClient = useQueryClient();
  const updateFilesFn = useServerFn(updateNcrFiles);

  return (
    <DocumentFilesCard
      files={ncr.files}
      uploadType={UploadType.NCR_EVIDENCE}
      permission="ncr:update"
      isLocked={ncr.status === NcrStatus.CLOSED}
      onSave={async (fileIds) => {
        await updateFilesFn({ data: { ncrId: ncr.id, fileIds } });
        await queryClient.invalidateQueries({ queryKey: ['ncrs'] });
      }}
    />
  );
}
