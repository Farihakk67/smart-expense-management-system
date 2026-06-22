const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');
const { protect } = require('../middleware/auth');

// @route   GET /api/expenses
// @desc    Get user expenses (with search & filter options)
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { search, category } = req.query;
    let query = { user: req.user._id };

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    const expenses = await Expense.find(query).sort({ date: -1 });
    res.json(expenses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/expenses/stats
// @desc    Get dashboard metrics & charts statistics
// @access  Private
router.get('/stats', protect, async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user._id });
    
    let total = 0;
    const categoryBreakdown = {};
    
    expenses.forEach((exp) => {
      total += exp.amount;
      categoryBreakdown[exp.category] = (categoryBreakdown[exp.category] || 0) + exp.amount;
    });

    res.json({
      total,
      categoryBreakdown,
      count: expenses.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   GET /api/expenses/export
// @desc    Export expenses to CSV format
// @access  Private
router.get('/export', protect, async (req, res) => {
  try {
    const expenses = await Expense.find({ user: req.user._id }).sort({ date: -1 });

    let csvContent = 'Title,Amount,Category,Date,Notes\n';

    expenses.forEach((exp) => {
      const formattedTitle = `"${exp.title.replace(/"/g, '""')}"`;
      const formattedNotes = exp.notes ? `"${exp.notes.replace(/"/g, '""')}"` : '';
      const formattedDate = new Date(exp.date).toISOString().split('T')[0];

      csvContent += `${formattedTitle},${exp.amount},${exp.category},${formattedDate},${formattedNotes}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=expenses.csv');
    res.status(200).send(csvContent);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   POST /api/expenses
// @desc    Create new expense
// @access  Private
router.post('/', protect, async (req, res) => {
  const { title, amount, category, date, notes } = req.body;

  // Basic validation
  if (!title || !amount || !category || !date) {
    return res.status(400).json({ message: 'Title, amount, category, and date are required' });
  }

  const numAmount = Number(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    return res.status(400).json({ message: 'Amount must be a positive number greater than zero' });
  }

  try {
    const expense = new Expense({
      user: req.user._id,
      title,
      amount: numAmount,
      category,
      date,
      notes,
    });

    const createdExpense = await expense.save();
    res.status(201).json(createdExpense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   PUT /api/expenses/:id
// @desc    Update an existing expense
// @access  Private
router.put('/:id', protect, async (req, res) => {
  const { title, amount, category, date, notes } = req.body;

  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check ownership
    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to edit this expense' });
    }

    if (amount !== undefined) {
      const numAmount = Number(amount);
      if (isNaN(numAmount) || numAmount <= 0) {
        return res.status(400).json({ message: 'Amount must be a positive number greater than zero' });
      }
      expense.amount = numAmount;
    }

    expense.title = title !== undefined ? title : expense.title;
    expense.category = category !== undefined ? category : expense.category;
    expense.date = date !== undefined ? date : expense.date;
    expense.notes = notes !== undefined ? notes : expense.notes;

    const updatedExpense = await expense.save();
    res.json(updatedExpense);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
// @access  Private
router.delete('/:id', protect, async (req, res) => {
  try {
    const expense = await Expense.findById(req.params.id);

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found' });
    }

    // Check ownership
    if (expense.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized to delete this expense' });
    }

    await expense.deleteOne();
    res.json({ message: 'Expense removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
