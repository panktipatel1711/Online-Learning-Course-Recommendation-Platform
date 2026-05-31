const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

exports.getRecommendations = async (req, res) => {
  try {
    const user = req.user;

    // Step 1: Query existing enrollments to exclude them from recommendations
    const activeEnrollments = await Enrollment.find({ user: user._id }).select('course');
    const enrolledCourseIds = activeEnrollments.map(e => e.course);

    // Dynamic Engine Vector Array Strategy
    const targetInterests = user.interests || [];
    const targetSkills = user.skills || [];

    const recommendations = await Course.aggregate([
      // Stage 1: Filter out courses the user is already enrolled in
      { $match: { _id: { $nin: enrolledCourseIds } } },
      
      // Stage 2: Calculate a recommendation score based on matching interests and skills
      {
        $addFields: {
          interestScore: { $size: { $setIntersection: ["$tags", targetInterests] } },
          skillScore: { $size: { $setIntersection: ["$skillsCovered", targetSkills] } }
        }
      },
      
      // Stage 3: Combine scores to create a total relevance weight
      {
        $addFields: {
          relevanceWeight: { $add: ["$interestScore", "$skillScore"] }
        }
      },
      
      // Stage 4: Sort by the highest relevance weight, breaking ties with newer courses
      { $sort: { relevanceWeight: -1, createdAt: -1 } },
      
      // Stage 5: Limit the output to the top 8 recommendations
      { $limit: 8 }
    ]);

    res.status(200).json({ success: true, data: recommendations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};