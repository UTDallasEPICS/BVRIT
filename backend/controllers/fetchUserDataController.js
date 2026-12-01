import profile from "../models/userProfilesModel.js";
import adoptionApplicationModel from "../models/adoptionApplicationModel.js";

export const userData = async (req, res) => {
    try {
        const userId = req.session.user.id;

        const userProfile = await profile
            .findOne({ userId })
            .select("userId gender location phone address")
            .populate("userId", "fname email");

        if (!userProfile) {
            return res.status(404).json({
                success: false,
                message: "Profile not found"
            });
        }

        const approvedApplications = await adoptionApplicationModel
            .find({ userId, status: "Approved" })
            .select("petId")
            .populate("petId", "name age gender imagePath adoptionStatus");

        const adoptedPets = approvedApplications
            .map((application) => application.petId)
            .filter(Boolean);

        return res.status(200).json({
            success: true,
            data: {
                profile: userProfile,
                adoptedPets
            }
        });
    } catch (error) {
        console.error("Error fetching user data:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch user data"
        });
    }
};