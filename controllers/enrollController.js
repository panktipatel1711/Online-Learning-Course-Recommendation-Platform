const Enrollment = require('../models/Enrollment');
const Progress = require('../models/Progress');

exports.enroll = async (req, res) => {
  try {
    const { courseId } = req.body;
    const userId = req.user.id;

    const existing = await Enrollment.findOne({ user: userId, course: courseId });
    if (existing) return res.status(400).json({ success: false, message: 'Already subscribed to this path.' });

    await Enrollment.create({ user: userId, course: courseId });
    await Progress.create({ user: userId, course: courseId, completedLessons: [], completionPercentage: 0 });

    res.status(201).json({ success: true, message: 'Enrollment successful.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getEnrolledCourses = async (req, res) => {
  try {
    const enrollments = await Enrollment.find({ user: req.user.id }).populate('course');
    const courses = enrollments.map(e => e.course).filter(Boolean);
    res.status(200).json({ success: true, data: courses });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};