
const mongoose = require('mongoose');
const Item = require('../models/itemSchema');
const BorrowRequest = require('../models/borrowRequestSchema');

const SendRequest = async (req, res) => {
  try {
    const { item: itemId, borrowDate, returnDate } = req.body;

    // Validate item ID
    if (!mongoose.isValidObjectId(itemId)) {
      return res.status(400).json({
        message: 'A valid item ID is required'
      });
    }

    // Validate dates
    const startDate = new Date(borrowDate);
    const endDate = new Date(returnDate);

    if (
      !borrowDate ||
      !returnDate ||
      isNaN(startDate.getTime()) ||
      isNaN(endDate.getTime()) ||
      endDate <= startDate
    ) {
      return res.status(400).json({
        message: 'Valid borrow and return dates are required. Return date must be after borrow date.'
      });
    }

    // Validate logged-in borrower
    if (!mongoose.isValidObjectId(req.user?.id)) {
      return res.status(401).json({
        message: 'Invalid borrower authentication'
      });
    }

    // Find item
    const item = await Item.findById(itemId);

    if (!item) {
      return res.status(404).json({
        message: 'Item not found'
      });
    }

    // Check availability
    if (!item.availability) {
      return res.status(409).json({
        message: 'This item is not available'
      });
    }

    // Check owner information
    if (!item.owner) {
      return res.status(400).json({
        message: 'This item has no owner information. Please contact the item owner.'
      });
    }

    // Validate owner ID
    if (!mongoose.isValidObjectId(item.owner)) {
      return res.status(400).json({
        message: 'Invalid item owner information'
      });
    }

    // Prevent borrowing own item
    if (item.owner.toString() === req.user.id) {
      return res.status(403).json({
        message: 'You cannot borrow your own item'
      });
    }

    // Check existing active request
    const duplicate = await BorrowRequest.exists({
      item: item._id,
      borrower: req.user.id,
      status: {
        $in: ['Pending', 'Approved', 'Borrowed', 'Return Requested']
      }
    });

    if (duplicate) {
      return res.status(409).json({
        message: 'You already have an active request for this item'
      });
    }

    // Create borrow request
    const request = await BorrowRequest.create({
      item: item._id,
      owner: item.owner,
      borrower: req.user.id,
      borrowDate: startDate,
      returnDate: endDate,
      status: 'Pending'
    });

    return res.status(201).json({
      message: 'Borrow request sent successfully',
      data: request
    });

  } catch (error) {
    console.error('SendRequest Error:', error);

    return res.status(500).json({
      message: 'Could not send borrow request',
      error: error.message
    });
  }
};

const GetReceivedRequests = async (req, res) => {
  try {
    const requests = await BorrowRequest.find({
      owner: req.user.id
    })
      .populate('item')
      .populate('borrower', 'name email phone location')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Received requests retrieved successfully',
      data: requests
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Could not retrieve requests',
      error: error.message
    });
  }
};

const GetMyRequests = async (req, res) => {
  try {
    const requests = await BorrowRequest.find({
      borrower: req.user.id
    })
      .populate('item')
      .populate('owner', 'name email phone location')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: 'Your requests retrieved successfully',
      data: requests
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Could not retrieve your requests',
      error: error.message
    });
  }
};

const ApproveRequest = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const request = await BorrowRequest.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'Pending') {
      return res.status(409).json({
        message: 'Only pending requests can be approved'
      });
    }

    const item = await Item.findById(request.item);

    if (!item || !item.availability) {
      return res.status(409).json({
        message: 'Item is no longer available'
      });
    }

    request.status = 'Approved';
    item.availability = false;

    await Promise.all([
      request.save(),
      item.save()
    ]);

    return res.status(200).json({
      message: 'Borrow request approved',
      data: request
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Could not approve request',
      error: error.message
    });
  }
};

const RejectRequest = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const request = await BorrowRequest.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'Pending') {
      return res.status(409).json({
        message: 'Only pending requests can be rejected'
      });
    }

    request.status = 'Rejected';
    await request.save();

    return res.status(200).json({
      message: 'Borrow request rejected',
      data: request
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Could not reject request',
      error: error.message
    });
  }
};

const CancelRequest = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const request = await BorrowRequest.findOne({
      _id: req.params.id,
      borrower: req.user.id
    });

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    if (request.status !== 'Pending') {
      return res.status(409).json({
        message: 'Only pending requests can be cancelled'
      });
    }

    request.status = 'Cancelled';
    await request.save();

    return res.status(200).json({
      message: 'Request cancelled successfully',
      data: request
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Could not cancel request',
      error: error.message
    });
  }
};

const RequestReturn = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const request = await BorrowRequest.findOne({
      _id: req.params.id,
      borrower: req.user.id
    });

    if (!request) {
      return res.status(404).json({
        message: 'Borrow request not found'
      });
    }

    if (!['Approved', 'Borrowed'].includes(request.status)) {
      return res.status(409).json({
        message: 'Only active borrowing can be marked for return'
      });
    }

    request.status = 'Return Requested';
    await request.save();

    return res.status(200).json({
      message: 'Return request sent to the owner',
      data: request
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Could not request return',
      error: error.message
    });
  }
};

const GetReturns = async (req, res) => {
  try {
    const requests = await BorrowRequest.find({
      owner: req.user.id,
      status: 'Return Requested'
    })
      .populate('item')
      .populate('borrower', 'name email phone location')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      message: 'Items awaiting return retrieved successfully',
      data: requests
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Could not retrieve returns',
      error: error.message
    });
  }
};

const ConfirmReturn = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid request ID' });
    }

    const request = await BorrowRequest.findOne({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!request) {
      return res.status(404).json({
        message: 'Return request not found'
      });
    }

    if (request.status !== 'Return Requested') {
      return res.status(409).json({
        message: 'This item has not been marked for return'
      });
    }

    const item = await Item.findById(request.item);

    if (!item) {
      return res.status(404).json({
        message: 'Associated item not found'
      });
    }

    request.status = 'Completed';
    item.availability = true;

    await Promise.all([
      request.save(),
      item.save()
    ]);

    return res.status(200).json({
      message: 'Item return confirmed successfully',
      data: request
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Could not confirm return',
      error: error.message
    });
  }
};

const GetHistory = async (req, res) => {
  try {
    const history = await BorrowRequest.find({
      status: 'Completed',
      $or: [
        { owner: req.user.id },
        { borrower: req.user.id }
      ]
    })
      .populate('item')
      .populate('owner', 'name email')
      .populate('borrower', 'name email')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      message: 'Completed borrowing history retrieved successfully',
      data: history
    });

  } catch (error) {
    return res.status(500).json({
      message: 'Could not retrieve history',
      error: error.message
    });
  }
};

module.exports = {
  SendRequest,
  GetReceivedRequests,
  GetMyRequests,
  ApproveRequest,
  RejectRequest,
  CancelRequest,
  RequestReturn,
  GetReturns,
  ConfirmReturn,
  GetHistory
};
