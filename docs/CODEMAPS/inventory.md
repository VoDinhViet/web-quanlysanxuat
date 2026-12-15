<!-- Generated: 2026-12-15 | Files scanned: ~190 | Token estimate: ~4800 -->
# Inventory codemap (web)
Receipts (PNK), issues (PXK), material requisitions, supplier returns, stock screens. BE twin: `be-quanlysanxuat/docs/CODEMAPS/inventory.md` (sections 2 Routes, 3 State flows, 4 Key rules). Screens and button labels: `docs/ui-flow.md` (see section 5 for stale parts).
Server fns: `src/features/<feature>/api/server-functions/<name>.api.ts`; query factories in `api/options/`. No server fn checks permissions; the BE controller does. BE paths are relative to `be-quanlysanxuat/`.

## 1. Features
| Feature folder (src/features/) | Role | Screens (pages/) | Types & status labels (src/lib/types/) | Schemas |
|---|---|---|---|---|
| inventory-receipts | Material receipt list, detail, 3-lane create, edit DRAFT; also the finished-goods receipt list and detail (`FinishedGoodsReceiptsPage`, `FinishedGoodsReceiptDetailPage`, same table/actions switched by `stockKind`; `constants/receipt-api-base-paths.ts` maps kind to BE base path) | InventoryReceiptsPage, InventoryReceiptDetailPage, CreateInventoryReceiptPage, UpdateInventoryReceiptPage, CreateFinishedGoodsReceiptPage | `inventory-receipt.type.ts`: status DRAFT "Nháp", PENDING_RECEIPT "Chờ nhập kho", PENDING_IQC "Chờ IQC", IQC_COMPLETED "Đã xong IQC", POSTED "Đã nhập kho", CANCELLED "Đã huỷ"; type PURCHASE/PRODUCTION/RETURN/OTHER | create (generic, -purchase, -return, -other, -finished-goods, lane-search), update, item-form, search |
| inventory-issues | Issue (PXK) list and detail, post/cancel; material list excludes SALES (`excludeIssueType`), finished-goods list pinned to SALES | InventoryIssuesPage, FinishedGoodsIssuesPage, InventoryIssueDetailPage | `inventory-issue.type.ts`: DRAFT "Nháp", POSTED "Đã xuất kho", CANCELLED "Đã huỷ"; type PRODUCTION/SALES/RETURN | search only |
| inventory-requisitions | Material requisition ("Phiếu lãnh vật tư") with approval | InventoryRequisitionsPage, InventoryRequisitionDetailPage, InventoryRequisitionCreatePage | `inventory-requisition.type.ts`: DRAFT "Nháp", PENDING_APPROVAL "Chờ duyệt", APPROVED "Đã duyệt", ISSUED "Đã xuất", REJECTED "Từ chối", CANCELLED "Đã hủy"; type PRODUCTION/OTHER | create, reject, search |
| inventory-products | Finished-goods stock list, per-item detail, ledger tab | InventoryProductsPage, InventoryProductDetailPage | `inventory-product.type.ts`, `product-ledger.type.ts` (movement labels derived on FE, e.g. "Nhập từ sản xuất", "Giao hàng (DO)", "Đảo bút toán (huỷ phiếu)") | search, detail-search |
| inventory-supplies | Material (SUPPLY) stock list | InventorySuppliesPage | `inventory-supply.type.ts`: NORMAL "Bình thường", WARNING "Cảnh báo", SHORTAGE "Thiếu" (computed from available vs minStock) | search |
| supplier-returns | Return-to-supplier list/detail, post, edit reason | SupplierReturnsPage, SupplierReturnDetailPage | `supplier-return.type.ts`: DRAFT "Chờ xuất", POSTED "Đã xuất", CANCELLED "Đã huỷ" | post, update, search |

## 2. Screens
Permission gate = entry in `src/lib/route-permissions.ts` (checked in `(authed)` beforeLoad); no route file has its own beforeLoad.
| UI route (URL) | Route file (src/routes/(authed)/manage_/) | Page component | Loader preloads (options) | Permission gate | Reached from |
|---|---|---|---|---|---|
| /manage/inventory-receipts | inventory-receipts/index.tsx | InventoryReceiptsPage (`stockKind=MATERIAL`) | inventoryReceiptsQueryOptions | inventory:read | Sidebar "Nhập kho vật tư" (todo badge) |
| /manage/finished-goods-receipts | finished-goods-receipts/index.tsx | FinishedGoodsReceiptsPage (`stockKind=FINISHED_GOODS`) | inventoryReceiptsQueryOptions | finished-goods-receipts:read | Sidebar "Nhập kho thành phẩm" (todo badge `finishedGoodsReceiptsToPost`); "Tạo phiếu nhập" button gated by `finished-goods-receipts:create` |
| /manage/finished-goods-receipts/create-receipt | finished-goods-receipts_/create-receipt.tsx | CreateFinishedGoodsReceiptPage -> CreateFinishedGoodsReceiptForm (3-step wizard: info, pick finished goods from `inventoryProductsQueryOptions`, quantities + confirm; own sections, hook `useCreateFinishedGoodsReceipt`, server fn `createFinishedGoodsReceipt`) | - | finished-goods-receipts:create | FG list "Tạo phiếu nhập"; "Xác nhận" button also needs `finished-goods-receipts:update` |
| /manage/finished-goods-receipts/$inventoryReceiptId | finished-goods-receipts_/$inventoryReceiptId.tsx | FinishedGoodsReceiptDetailPage (no related-notes card, no edit page yet) | inventoryReceiptQueryOptions | finished-goods-receipts:read | list row; ledger link in "Tồn kho thành phẩm" |
| /manage/inventory-receipts/$inventoryReceiptId | inventory-receipts_/$inventoryReceiptId.tsx | InventoryReceiptDetailPage | inventoryReceiptQueryOptions | inventory:read | list row "Xem chi tiết" |
| /manage/inventory-receipts/$inventoryReceiptId/update | inventory-receipts_/$inventoryReceiptId_.update.tsx | UpdateInventoryReceiptPage | inventoryReceiptQueryOptions | inventory:update | list row "Chỉnh sửa" (DRAFT only) |
| /manage/inventory-receipts/create-receipt?lane=po\|return\|other | inventory-receipts_/create-receipt.tsx | CreateInventoryReceiptPage | none | inventory:create | list "Tạo phiếu nhập"; ManageQuickActions |
| /manage/inventory-issues | inventory-issues/index.tsx | InventoryIssuesPage | inventoryIssuesQueryOptions | inventory:read | Sidebar "Xuất kho vật tư" (todo badge) |
| /manage/finished-goods-issues | finished-goods-issues/index.tsx | FinishedGoodsIssuesPage (same table/filter as above, `issueType=SALES` fixed) | inventoryIssuesQueryOptions | inventory:read | Sidebar "Xuất kho thành phẩm" (todo badge `salesIssuesToPost`) |
| /manage/inventory-issues/$issueId | inventory-issues_/$issueId.tsx | InventoryIssueDetailPage | inventoryIssueQueryOptions | inventory:read | list "Xem chi tiết"; requisition detail "Phiếu xuất kho" |
| /manage/inventory-requisitions | inventory-requisitions/index.tsx | InventoryRequisitionsPage | inventoryRequisitionsQueryOptions | inventory-requisitions:read | Sidebar "Phiếu lãnh vật tư" (badge) |
| /manage/inventory-requisitions/$requisitionId | inventory-requisitions_/$requisitionId.tsx | InventoryRequisitionDetailPage | inventoryRequisitionQueryOptions | inventory-requisitions:read | list row |
| /manage/inventory-requisitions/create?type=PRODUCTION\|OTHER&productionJobId= | inventory-requisitions_/create.tsx | InventoryRequisitionCreatePage | none | inventory-requisitions:create | list "+ Lãnh từ LSX" / "+ Lãnh khác"; Job BOM tab (production-jobs/ProductionJobBomTab.tsx) |
| /manage/inventory-products | inventory-products/index.tsx | InventoryProductsPage | inventoryProductsQueryOptions | inventory:read | Sidebar "Tồn kho thành phẩm" |
| /manage/inventory-products/$itemId | inventory-products_/$itemId.tsx | InventoryProductDetailPage | itemInventoryQueryOptions, itemQueryOptions (products) | inventory:read (comment: read-only viewer must reach it) | list row |
| /manage/inventory-supplies | inventory-supplies/index.tsx | InventorySuppliesPage | supplyInventoryQueryOptions, supplierOptionsQueryOptions | inventory:read | Sidebar "Tồn kho vật tư" |
| /manage/supplier-returns | supplier-returns/index.tsx | SupplierReturnsPage | supplierReturnsQueryOptions, supplierOptionsQueryOptions | inventory:read | Sidebar "Trả NCC" |
| /manage/supplier-returns/$supplierReturnId | supplier-returns_/$supplierReturnId.tsx | SupplierReturnDetailPage | itemQueryOptions, supplierReturnQueryOptions, supplierQueryOptions | inventory:read | list row; IQC detail (iqc/IqcDetailActions.tsx link) |

## 3. Actions -> endpoints
All paths prefixed `/api`. Permission = BE `@Permissions`. "FE gate" in the trigger column is the `PermissionGate` / `RoutePermissionGate` around the button.
### inventory-receipts (BE: inventory-receipts.controller.ts; BE codemap "State flows" receipt)
Server functions take `stockKind` and call `/api/inventory-receipts` (MATERIAL, `inventory:*`) or `/api/finished-goods-receipts` (FINISHED_GOODS, `finished-goods-receipts:read|update|delete`) with the same verbs; the table below lists the material paths. A finished-goods receipt is created through `POST /api/finished-goods-receipts` (`create-finished-goods-receipt.api.ts`); `POST /inventory-receipts` now rejects finished-goods lines (E331). `InventoryReceiptsTableFilter` takes the "Tạo phiếu nhập" link as a `createAction` slot from each list page.
| Action / trigger | Server fn | Endpoint | Permission | BE Controller.method (file:line) |
|---|---|---|---|---|
| List (loader) | getInventoryReceipts | GET /inventory-receipts | inventory:read | getInventoryReceipts (src/api/inventory-receipts/inventory-receipts.controller.ts:44) |
| Detail (loader) | getInventoryReceipt | GET /inventory-receipts/:receiptId | inventory:read | getInventoryReceipt (:56) |
| Related notes card on detail | getInventoryReceiptRelatedNotes | GET /inventory-receipts/:receiptId/related-notes | inventory:read | getRelatedNotes (:173) |
| Wizard "Lưu nháp" / "Xác nhận ..." (step 1 of create) | createInventoryReceipt | POST /inventory-receipts | inventory:create | createInventoryReceipt (:69) |
| Edit form (DRAFT) save | updateInventoryReceipt | PATCH /inventory-receipts/:receiptId | inventory:update | updateInventoryReceipt (:85) |
| InventoryReceiptFilesCard on detail (`DocumentFilesCard`, saves on upload or removal, read-only when CANCELLED or without the permission) | updateInventoryReceiptFiles | PATCH /inventory-receipts/:receiptId/files | inventory:update | updateInventoryReceiptFiles |
| List row "Xóa phiếu" (DRAFT; FE gate inventory:delete) | deleteInventoryReceipt | DELETE /inventory-receipts/:receiptId | inventory:delete | deleteInventoryReceipt (:101) |
| Detail "Xác nhận" (DRAFT) and wizard step 2 | confirmInventoryReceipt | POST /inventory-receipts/:receiptId/confirm | inventory:update | confirmInventoryReceipt (:114) |
| Detail "Xác nhận nhập kho" of a finished-goods PRODUCTION receipt (from OQC): `PostFinishedGoodsReceiptDialog` (wide table, lines paged 10/page from `getFinishedGoodsReceiptItems` → GET /finished-goods-receipts/:receiptId/items, only edited lines are sent) enters the counted qty per line (default = OQC qty, max = OQC qty, short needs a note; BE opens an NCR for the shortage) | postFinishedGoodsReceipt (`post-finished-goods-receipt.api.ts`) | POST /finished-goods-receipts/:receiptId/post body `{lines}` | finished-goods-receipts:update | postFinishedGoodsReceipt |
| Detail "Xác nhận nhập kho" (the only place stock is posted from the UI) | postInventoryReceipt | POST /inventory-receipts/:receiptId/post | inventory:update | postInventoryReceipt (:131) |
| Detail "Hủy phiếu" | cancelInventoryReceipt | POST /inventory-receipts/:receiptId/cancel | inventory:update | cancelInventoryReceipt (:148) |
| Detail "Xuất" menu "Phiếu nhập kho" / "File tài liệu PDF" (FE gate inventory:read) | exportInventoryReceiptPdf | GET /inventory-receipts/:receiptId/export-pdf | inventory:read | exportInventoryReceiptPdf (:160) |
| List "Xuất Excel" (`ExportInventoryReceiptsButton`, material list only; the finished-goods receipt list has no export) | exportInventoryReceipts | GET /inventory-receipts/export | inventory:read | exportInventoryReceipts (src/api/inventory-receipts/inventory-receipts.controller.ts). Over 10.000 rows BE returns `E336`, shown as "thu hẹp bộ lọc" |
### inventory-issues (BE codemap "State flows" issue)
| Action / trigger | Server fn | Endpoint | Permission | BE Controller.method (file:line) |
|---|---|---|---|---|
| List (loader) | getInventoryIssues | GET /inventory-issues | inventory:read | getInventoryIssues (src/api/inventory-issues/inventory-issues.controller.ts:45) |
| Detail (loader) | getInventoryIssue | GET /inventory-issues/:issueId | inventory:read | getInventoryIssue (:57) |
| List "Xuất Excel" (`ExportInventoryIssuesButton`; one server fn for both the material and the finished-goods issue list, each page pins `excludeIssueType` or `issueType` = SALES) | exportInventoryIssues | GET /inventory-issues/export | inventory:read | exportInventoryIssues (src/api/inventory-issues/inventory-issues.controller.ts); `E336` over 10.000 rows |
| Detail "In" / "Xuất" > PDF (`PdfExportActions`) | exportInventoryIssuePdf | GET /inventory-issues/:issueId/export-pdf | inventory:read | exportInventoryIssuePdf (:69) |
| Detail "Xuất kho" (DRAFT; FE gate inventory:update; `PostInventoryIssueDialog`: optional note + photos/files, camera on phone, photos >2MB downscaled) | postInventoryIssue | POST /inventory-issues/:issueId/post | inventory:update | postInventoryIssue (:123) |
| Detail "Hủy phiếu" (DRAFT; FE gate also `outbound:update` when the issue has `outboundOrder`, the DO is cancelled too) | cancelInventoryIssue | POST /inventory-issues/:issueId/cancel | inventory:update (+ outbound:update for DO-linked) | cancelInventoryIssue (:142) |
### inventory-requisitions (BE codemap "State flows" requisition)
| Action / trigger | Server fn | Endpoint | Permission | BE Controller.method (file:line) |
|---|---|---|---|---|
| List (loader) | getInventoryRequisitions | GET /inventory-requisitions | inventory-requisitions:read | getInventoryRequisitions (src/api/inventory-requisitions/inventory-requisitions.controller.ts:48) |
| Create picker (job BOM lines / other items) | getRequisitionLines | GET /inventory-requisitions/lines | inventory-requisitions:read | getRequisitionLines (:65) |
| Detail (loader) | getInventoryRequisition | GET /inventory-requisitions/:requisitionId | inventory-requisitions:read | getInventoryRequisition (:77) |
| Create form submit | createInventoryRequisition | POST /inventory-requisitions | inventory-requisitions:create | createInventoryRequisition (:105) |
| Edit lines on detail (DRAFT/REJECTED; useHasPermission update) | updateInventoryRequisition | PATCH /inventory-requisitions/:requisitionId | inventory-requisitions:update | updateInventoryRequisition (:122) |
| Detail "Xoá phiếu" (DRAFT) | deleteInventoryRequisition | DELETE /inventory-requisitions/:requisitionId | inventory-requisitions:delete | deleteInventoryRequisition (:138) |
| Detail "Gửi duyệt" / "Gửi duyệt lại" | sendInventoryRequisition | POST /inventory-requisitions/:requisitionId/send | inventory-requisitions:update | sendInventoryRequisition (:152) |
| Detail "Duyệt" | approveInventoryRequisition | POST /inventory-requisitions/:requisitionId/approve | inventory-requisitions:approve | approveInventoryRequisition (:170) |
| Detail "Từ chối" (reason dialog) | rejectInventoryRequisition | POST /inventory-requisitions/:requisitionId/reject | inventory-requisitions:approve | rejectInventoryRequisition (:186) |
| Detail "In" / "Xuất" > PDF (`PdfExportActions`) | exportInventoryRequisitionPdf | GET /inventory-requisitions/:requisitionId/export-pdf | inventory-requisitions:read | exportInventoryRequisitionPdf (:91) |
### supplier-returns (BE codemap "State flows" supplier return)
| Action / trigger | Server fn | Endpoint | Permission | BE Controller.method (file:line) |
|---|---|---|---|---|
| List (loader) | getSupplierReturns | GET /supplier-returns | inventory:read | getSupplierReturns (src/api/supplier-returns/supplier-returns.controller.ts:39) |
| Detail (loader) | getSupplierReturn | GET /supplier-returns/:supplierReturnId | inventory:read | getSupplierReturn (:51) |
| Detail "In" / "Xuất" > PDF (`PdfExportActions`) | export-supplier-return-pdf | GET /supplier-returns/:supplierReturnId/export-pdf | inventory:read | exportSupplierReturnPdf |
| Detail return-reason field (toast "Đã cập nhật lý do trả hàng") | updateSupplierReturn | PATCH /supplier-returns/:supplierReturnId | inventory:update | updateSupplierReturn (:64) |
| Detail "Xác nhận xuất" (DRAFT; FE gate inventory:update; optional note + attachments) | postSupplierReturn | POST /supplier-returns/:supplierReturnId/post | inventory:update | postSupplierReturn (:82) |
### inventory-products and inventory-supplies
| Action / trigger | Server fn | Endpoint | Permission | BE Controller.method (file:line) |
|---|---|---|---|---|
| FG stock list (loader) | getProductInventory | GET /inventory-products | inventory:read | getInventoryProducts (src/api/inventory-products/inventory-products.controller.ts:28) |
| FG list "Xuất Excel" | exportInventoryProducts | GET /inventory-products/export | inventory:read | exportInventoryProducts |
| FG detail stat tiles (loader) | getItemInventory | GET /inventory-products | inventory:read | getInventoryProducts (:28), same route as above, filtered by item |
| Detail "ledger" tab | getProductLedger | GET /inventory-products/:itemId/ledger | inventory:read | getProductLedger (:42) |
| Material stock list (loader) | getSupplyInventory | GET /inventory-supplies | inventory:read | getInventorySupplies (src/api/inventory-supplies/inventory-supplies.controller.ts:39) |
| Material stock list "Xuất Excel" (button in `InventorySuppliesTableFilter`; same `asOfDate` end-of-day transform as the list) | exportInventorySupplies | GET /inventory-supplies/export | inventory:read | exportInventorySupplies (src/api/inventory-supplies/inventory-supplies.controller.ts); `E336` over 10.000 rows |
| Material list > eye button or "Đã giữ X" link opens `HeldRequisitionsDialog` ("Chi tiết số lượng đã giữ"; filters and paging are local state, item numbers come from the list row) | getHeldRequisitions | GET /inventory-supplies/:itemId/held-requisitions | inventory:read | getHeldRequisitions (:55) |
| "Nhập tồn" dialog > template card "Tải về" (`InventoryImportDialog`, gate inventory:import) | downloadInventoryImportTemplate | GET /inventory-supplies/import-template | inventory:import | downloadImportTemplate (:51) |
| Same dialog > "Nhập tồn kho" (drop / pick / Ctrl+V a .xlsx; file parsed in the server fn, blank "Tồn thực tế" rows skipped) | importInventoryFile | POST /inventory-supplies/import | inventory:import | importStock (:62); invalidates inventory-supplies + inventory-requisitions |

Rows above: 31 (30 distinct BE routes).

## 4. UI state flow
Receipt (`InventoryReceiptDetailActions.tsx`):
- DRAFT --"Xác nhận" (confirm)--> PENDING_IQC if `requiresIqc`, else PENDING_RECEIPT (no stock yet)
- PENDING_RECEIPT | IQC_COMPLETED | PENDING_IQC --"Xác nhận nhập kho" (post)--> POSTED (stock added; BE rejects with E153 while IQC open)
- PENDING_IQC --(BE, last IQC completes)--> IQC_COMPLETED
- any status except POSTED/CANCELLED --"Hủy phiếu" (cancel)--> CANCELLED (linked IQC cancelled too)
- Edit and "Xóa phiếu" visible only in DRAFT (list row cells); query keys invalidated on action: inventory-receipts, inventory-products, iqc, production-orders, production-jobs, purchase-orders, purchase-ledger, payment-requests, reports.
- Wizard (`use-create-inventory-receipt.ts`, Return/Other lanes): create -> DRAFT ("Lưu nháp"); "Xác nhận (Chờ IQC)" or "Xác nhận (Chờ nhập kho)" = create+confirm -> PENDING_IQC / PENDING_RECEIPT. PO lane (`CreateInventoryReceiptPurchaseForm.tsx`) does the same. No lane posts: stock goes up only from the detail page "Xác nhận nhập kho" (PH-119). If create succeeds but confirm fails the receipt stays and the user is sent to the list with a toast.
Issue (`InventoryIssueDetailActions.tsx`): DRAFT --"Xuất kho"--> POSTED; DRAFT --"Hủy phiếu"--> CANCELLED. Dialog adds "Phiếu lãnh vật tư liên quan sẽ chuyển sang Đã xuất" when the PXK came from a requisition (invalidates inventory-requisitions).
Requisition (`InventoryRequisitionDetailActions.tsx`):
- DRAFT --"Gửi duyệt"--> PENDING_APPROVAL; REJECTED --"Gửi duyệt lại"--> PENDING_APPROVAL (no re-edit required)
- PENDING_APPROVAL --"Duyệt" (approve; BE generates the PXK)--> APPROVED; --"Từ chối"--> REJECTED
- DRAFT --"Xoá phiếu"--> deleted (navigates to list); APPROVED shows "Phiếu xuất kho" link to the PXK
- APPROVED --(PXK posted via issue detail "Xuất kho")--> ISSUED; --(PXK cancelled)--> CANCELLED; both set by the BE, not by a requisition server fn
- Saving edited lines on a REJECTED requisition: BE returns it to DRAFT (`ensureRequisitionEditable`).
Supplier return: DRAFT "Chờ xuất" --"Xác nhận xuất"--> POSTED "Đã xuất" (stock deducted if the receipt was posted; linked IQC auto-completed per dialog text). No FE create, edit-lines or cancel.
Stock screens are read-only (no actions).

## 5. Gaps and quirks
13 BE routes have no FE caller (verified by reading the feature folders, not mocks):
- inventory-adjustments (7 routes: list, detail, create, patch, delete, post, cancel): no UI at all. The orphan FE folder `features/inventory-adjustments/` was removed on 2026-11-30.
- inventory-issues POST/PATCH/DELETE (3): no server fn. PXK are created by the BE on requisition approve or DO approve (DRAFT SALES issue; PATCH/DELETE blocked E319); the UI only lists, views, posts and cancels them.
- inventory-requisitions POST :id/cancel (1): no server fn or button; a requisition becomes CANCELLED only through its PXK cancel.
- GET /inventory/balances and /inventory/transactions (2): no FE caller. FE stock screens use /inventory-products and /inventory-supplies instead.
Other quirks:
- `getProductInventory` (list) and `getItemInventory` (detail) hit the same `GET /inventory-products`; they differ only in filters and query key (`["inventory-products","list"|"detail"]`).
- Receipt create route is only `create-receipt?lane=po|return|other` (default `po`); there is no `/create`. POs are picked inside the PO-lane wizard (not from the PO detail page): step 1 ticks one or more POs of one supplier (other suppliers' rows are disabled), steps 2 and 3 list the lines of all of them with a PO column. A receipt has no header PO: the list and detail read `purchaseOrders[]` (`PurchaseOrderLinks`) and each detail line carries its own `purchaseOrder`; the update form shows the PO codes read-only and edits lines within them. Draft key `create-inventory-receipt-purchase-v5`. Receipt date (PH-215): every create/update header and the PO wizard step 3 (`DateField`, default today) accept only today-7..today via `getReceiptDateRange()` (`constants/receipt-date.ts`, VN time) passed as `minDate`/`maxDate` to `DatePicker`/`DateField`; the schemas refine the same range, a restored wizard draft resets its date to today, and BE `E335` shows the same message.
- `ui-flow.md` stale items: `/manage/inventory-issues/$issueId` exists; stock-materials URL is `/manage/inventory-supplies` ("Tồn kho vật tư"); requisition create is deep-linked from the Job BOM tab ("Lãnh vật tư cho Job").
- Print: receipt export works; issue, requisition and supplier-return have no print button (the disabled placeholders were removed).
- Supplier return reason edit has no PermissionGate in `SupplierReturnReasonField.tsx`; the BE enforces inventory:update. Unverified: whether the field is read-only after POSTED.
- Sidebar badge counts (`inventoryRequisitions`, `inventoryReceiptsToPost`, `inventoryIssuesToPost`) come from the reports/integration domain; origin endpoint unverified here.
