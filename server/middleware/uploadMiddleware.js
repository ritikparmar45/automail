const multer = require('multer');

const MAX_PDF_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_CSV_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

const pdfUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_PDF_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    const isPdfMime = file.mimetype === 'application/pdf';
    const isPdfExt = file.originalname.toLowerCase().endsWith('.pdf');
    if (isPdfMime || isPdfExt) {
      return cb(null, true);
    }
    return cb(new Error('Only PDF files are allowed for resume upload'));
  },
});

const csvUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_CSV_SIZE_BYTES },
  fileFilter: (req, file, cb) => {
    const isCsvMime =
      file.mimetype === 'text/csv' ||
      file.mimetype === 'application/vnd.ms-excel' ||
      file.mimetype === 'text/plain';
    const isCsvExt = file.originalname.toLowerCase().endsWith('.csv');
    if (isCsvMime || isCsvExt) {
      return cb(null, true);
    }
    return cb(new Error('Only CSV files are allowed for bulk import'));
  },
});

module.exports = { pdfUpload, csvUpload };
