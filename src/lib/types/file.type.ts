export enum UploadType {
  USER_AVATAR = 'USER_AVATAR',
  SUPPLY_IMAGE = 'SUPPLY_IMAGE',
  SUPPLY_DOCUMENT = 'SUPPLY_DOCUMENT',
  PRODUCT_IMAGE = 'PRODUCT_IMAGE',
  PRODUCT_DOCUMENT = 'PRODUCT_DOCUMENT',
  SUPPLIER_LOGO = 'SUPPLIER_LOGO',
  SUPPLIER_DOCUMENT = 'SUPPLIER_DOCUMENT',
  BOM_ITEM_DRAWING = 'BOM_ITEM_DRAWING',
  ORDER_DOCUMENT = 'ORDER_DOCUMENT',
  IQC_EVIDENCE = 'IQC_EVIDENCE',
  IQC_DISPOSITION_EVIDENCE = 'IQC_DISPOSITION_EVIDENCE',
  OQC_EVIDENCE = 'OQC_EVIDENCE',
  OQC_DISPOSITION_EVIDENCE = 'OQC_DISPOSITION_EVIDENCE',
  PRODUCTION_OPERATION_EVIDENCE = 'PRODUCTION_OPERATION_EVIDENCE',
  SUPPLIER_RETURN_EVIDENCE = 'SUPPLIER_RETURN_EVIDENCE',
  ITEM_DOCUMENT = 'ITEM_DOCUMENT',
  BOM_ITEM_IMAGE = 'BOM_ITEM_IMAGE',
  PRODUCTION_ORDER_SIGNED_DOCUMENT = 'PRODUCTION_ORDER_SIGNED_DOCUMENT',
  QUOTATION_SUPPLIER_EVIDENCE = 'QUOTATION_SUPPLIER_EVIDENCE',
  INVENTORY_ISSUE_EVIDENCE = 'INVENTORY_ISSUE_EVIDENCE',
  PAYMENT_REQUEST_DOCUMENT = 'PAYMENT_REQUEST_DOCUMENT',
  INVENTORY_RECEIPT_DOCUMENT = 'INVENTORY_RECEIPT_DOCUMENT',
  NCR_EVIDENCE = 'NCR_EVIDENCE',
}

export enum FileKind {
  IMAGE = 'IMAGE',
  DOCUMENT = 'DOCUMENT',
  EVIDENCE = 'EVIDENCE',
}

export type FileResource = {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  originalName: string;
  mimetype: string;
  size: number;
  type: UploadType;
  kind: FileKind;
  createdAt: string;
};

export const MAX_DOCUMENT_SIZE_MB = 95;
export const MAX_DOCUMENT_SIZE_BYTES = MAX_DOCUMENT_SIZE_MB * 1024 * 1024;

export const ACCEPTED_IMAGE_TYPES = {
  'image/jpeg': [],
  'image/png': [],
  'image/webp': [],
  'image/gif': [],
};

export const ACCEPTED_DOCUMENT_TYPES = {
  'application/pdf': ['.pdf'],
  'application/rtf': ['.rtf'],
  'application/epub+zip': ['.epub'],

  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': [
    '.docx',
  ],
  'application/vnd.openxmlformats-officedocument.wordprocessingml.template': [
    '.dotx',
  ],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': [
    '.xlsx',
  ],
  'application/vnd.openxmlformats-officedocument.spreadsheetml.template': [
    '.xltx',
  ],
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': [
    '.pptx',
  ],
  'application/vnd.openxmlformats-officedocument.presentationml.slideshow': [
    '.ppsx',
  ],
  'application/vnd.openxmlformats-officedocument.presentationml.template': [
    '.potx',
  ],

  'application/vnd.oasis.opendocument.text': ['.odt'],
  'application/vnd.oasis.opendocument.text-template': ['.ott'],
  'application/vnd.oasis.opendocument.spreadsheet': ['.ods'],
  'application/vnd.oasis.opendocument.spreadsheet-template': ['.ots'],
  'application/vnd.oasis.opendocument.presentation': ['.odp'],
  'application/vnd.oasis.opendocument.presentation-template': ['.otp'],
  'application/vnd.oasis.opendocument.graphics': ['.odg'],

  'image/vnd.dwg': ['.dwg'],
  'application/vnd.visio': ['.vsdx'],

  'application/vnd.apple.pages': ['.pages'],
  'application/vnd.apple.numbers': ['.numbers'],
  'application/vnd.apple.keynote': ['.key'],

  'application/zip': ['.zip'],
  'application/x-rar-compressed': ['.rar'],
  'application/x-7z-compressed': ['.7z'],
  'application/x-tar': ['.tar'],
  'application/gzip': ['.gz'],
  'application/x-bzip2': ['.bz2'],

  'video/mp4': ['.mp4'],
  'video/quicktime': ['.mov'],
  'video/webm': ['.webm'],
};

export const ACCEPTED_EVIDENCE_TYPES = {
  ...ACCEPTED_IMAGE_TYPES,
  ...ACCEPTED_DOCUMENT_TYPES,
};
