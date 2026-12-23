type MissingFieldValueProps = {
  label?: string;
};

export function MissingFieldValue({
  label = 'Chưa có API',
}: MissingFieldValueProps) {
  return (
    <span className="text-xs font-medium text-warning italic">{label}</span>
  );
}
