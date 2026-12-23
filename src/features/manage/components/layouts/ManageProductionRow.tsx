import { ManageJobDueDateTable } from '@/features/manage/components/composites/ManageJobDueDateTable';
import { ManageProductionChart } from '@/features/manage/components/composites/ManageProductionChart';

export function ManageProductionRow() {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <ManageProductionChart />
      <ManageJobDueDateTable />
    </div>
  );
}
