const express = require('express');
const router = express.Router();
const {
  SendRequest, GetReceivedRequests, GetMyRequests, ApproveRequest, RejectRequest,
  CancelRequest, RequestReturn, GetReturns, ConfirmReturn, GetHistory
} = require('../controllers/requestController');
const { middleware, ownerMiddleware, borrowerMiddleware } = require('../middleware/AuthMiddleware');

router.post('/request', middleware, borrowerMiddleware, SendRequest);
router.get('/requests', middleware, ownerMiddleware, GetReceivedRequests);
router.put('/approve/:id', middleware, ownerMiddleware, ApproveRequest);
router.put('/reject/:id', middleware, ownerMiddleware, RejectRequest);
router.get('/myrequests', middleware, borrowerMiddleware, GetMyRequests);
router.delete('/cancelrequest/:id', middleware, borrowerMiddleware, CancelRequest);

// Extra lifecycle endpoint: borrower asks the owner to confirm a return.
router.put('/requestreturn/:id', middleware, borrowerMiddleware, RequestReturn);
router.get('/returns', middleware, ownerMiddleware, GetReturns);
router.put('/return/:id', middleware, ownerMiddleware, ConfirmReturn);
router.get('/history', middleware, GetHistory);

module.exports = router;
