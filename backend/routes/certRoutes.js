const express = require('express');
const {
  getCertStatus,
  submitExam,
  getCertificate,
  verifyCertificate,
  getAllCertificates,
  revokeCertificate,
  reissueCertificate,
} = require('../controllers/certController');
const { protect, studentOnly, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/status', protect, studentOnly, getCertStatus);
router.post('/submit', protect, studentOnly, submitExam);
router.get('/my', protect, studentOnly, getCertificate);

router.get('/verify/:id', verifyCertificate);
router.get('/', protect, adminOnly, getAllCertificates);
router.patch('/revoke/:id', protect, adminOnly, revokeCertificate);
router.patch('/reissue/:id', protect, adminOnly, reissueCertificate);

module.exports = router;
