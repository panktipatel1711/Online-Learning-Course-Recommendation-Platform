const Progress = require('../models/Progress');
const Course = require('../models/Course');

exports.updateProgress = async (req, res) => {
  try {
    const { courseId, lessonId } = req.body;
    const userId = req.user.id;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ success: false, message: 'Course context missing.' });

    let progress = await Progress.findOne({ user: userId, course: courseId });
    if (!progress) return res.status(404).json({ success: false, message: 'Active registration required.' });

    if (!progress.completedLessons.includes(lessonId)) {
      progress.completedLessons.push(lessonId);
    }

    const totalLessons = course.lessons.length;
    progress.completionPercentage = totalLessons > 0 
      ? Math.round((progress.completedLessons.length / totalLessons) * 100) 
      : 0;
    progress.lastAccessed = Date.now();

    await progress.save();
    res.status(200).json({ success: true, data: progress });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getProgressData = async (req, res) => {
  try {
    const progress = await Progress.findOne({ user: req.user.id, course: req.params.courseId });
    if (!progress) return res.status(200).json({ success: true, data: { completionPercentage: 0, completedLessons: [] } });
    res.status(200).json({ success: true, data: progress });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};