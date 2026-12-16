import { useField } from '@tanstack/react-form';

import {
  computeOrderTotals,
  formatSignedAmount,
} from '@/features/orders/constants/order-totals';
import { updateOrderFormDefaultValues } from '@/features/orders/schemas/update-order.schema';
import { withForm } from '@/hooks/use-app-form';
import { decimalFormatter, moneyDecimals } from '@/lib/currency';
import {
  Currency,
  OrderDiscountType,
  orderDiscountTypeLabels,
} from '@/lib/types/order.type';
import { buildOptionsFromLabels } from '@/lib/utils';

const discountTypeOptions = buildOptionsFromLabels(orderDiscountTypeLabels);

// Bước ④ của wizard: 4 field tiền qua AppFormFields.tsx's kit + preview tổng tiền đọc trực tiếp
// từ form qua form.Subscribe. Render bởi UpdateOrderConfirmSection.tsx — cùng khuôn
// CreateOrderTotalsSummary.tsx (TanStack Form).
export const UpdateOrderTotalsSummary = withForm({
  defaultValues: updateOrderFormDefaultValues,
  props: { disabled: false },
  render: function Render({ form, disabled }) {
    const currency = useField({ form, name: 'currency' }).state.value;
    const discountType = useField({ form, name: 'discountType' }).state.value;

    return (
      <div className="space-y-3">
        <div>
          <span className="block text-sm font-medium text-foreground">
            Thanh toán
          </span>
          <p className="text-xs text-muted-foreground">
            Áp dụng cho toàn bộ đơn hàng
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <form.AppField name="discountType">
            {(field) => (
              <field.SelectField
                label="Loại chiết khấu"
                options={discountTypeOptions}
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="discountValue">
            {(field) => (
              <field.NumberField
                label="Giá trị chiết khấu"
                decimalScale={
                  discountType === OrderDiscountType.AMOUNT
                    ? moneyDecimals(currency)
                    : 4
                }
                placeholder="0"
                disabled={disabled}
              />
            )}
          </form.AppField>

          <form.AppField name="vatPercent">
            {(field) => (
              <field.NumberField
                label="Thuế VAT (%)"
                placeholder="0"
                disabled={disabled}
                thousandSeparator={false}
              />
            )}
          </form.AppField>

          <form.AppField name="shippingFee">
            {(field) => (
              <field.NumberField
                label={`Phí vận chuyển (${currency})`}
                decimalScale={moneyDecimals(currency)}
                placeholder="0"
                disabled={disabled}
              />
            )}
          </form.AppField>
        </div>

        <OrderTotalsPreview form={form} />
      </div>
    );
  },
});

// `form.Subscribe` với selector trả **object** (không phải tuple — giữ đúng kiểu từng field,
// tránh cast lại) vì cần nhiều field cùng lúc trong 1 lần render, đúng rule trong
// forms-and-ui.md.
const OrderTotalsPreview = withForm({
  defaultValues: updateOrderFormDefaultValues,
  props: {},
  render: function Render({ form }) {
    return (
      <form.Subscribe
        selector={(state) => ({
          items: state.values.items,
          discountType: state.values.discountType,
          discountValue: state.values.discountValue,
          vatPercent: state.values.vatPercent,
          shippingFee: state.values.shippingFee,
          currency: state.values.currency,
          exchangeRate: state.values.exchangeRate,
        })}
      >
        {({
          items,
          discountType,
          discountValue,
          vatPercent,
          shippingFee,
          currency,
          exchangeRate,
        }) => {
          const totals = computeOrderTotals(
            items,
            discountType,
            discountValue ?? 0,
            vatPercent ?? 0,
            shippingFee ?? 0,
            exchangeRate ?? 0,
            currency,
          );

          return (
            <div className="border-t border-dashed border-border pt-4">
              <dl className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Tổng tiền hàng</dt>
                  <dd className="text-foreground tabular-nums">
                    {decimalFormatter.format(totals.subtotal)}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Chiết khấu</dt>
                  <dd className="text-foreground tabular-nums">
                    {formatSignedAmount(totals.discountAmount, '−')}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Thuế VAT</dt>
                  <dd className="text-foreground tabular-nums">
                    {formatSignedAmount(totals.vatAmount, '+')}
                  </dd>
                </div>
                <div className="flex items-center justify-between">
                  <dt className="text-muted-foreground">Phí vận chuyển</dt>
                  <dd className="text-foreground tabular-nums">
                    {formatSignedAmount(totals.shippingFee, '+')}
                  </dd>
                </div>
              </dl>

              <div className="mt-3 flex items-end justify-between border-t border-dashed border-border pt-3">
                <span className="font-heading text-sm text-foreground">
                  Tổng thanh toán
                </span>
                <span className="flex items-baseline gap-1.5">
                  <span className="text-2xl font-medium text-primary tabular-nums">
                    {decimalFormatter.format(totals.total)}
                  </span>
                  <span className="text-xs font-medium text-muted-foreground">
                    {currency}
                  </span>
                </span>
              </div>

              {currency !== Currency.VND && (
                <p className="mt-1 text-right text-xs text-muted-foreground tabular-nums">
                  ≈ {decimalFormatter.format(totals.totalVnd)} VND
                </p>
              )}

              <p className="mt-3 text-xs text-muted-foreground">
                Số liệu tạm tính, số cuối cùng lấy sau khi lưu đơn hàng.
              </p>
            </div>
          );
        }}
      </form.Subscribe>
    );
  },
});
