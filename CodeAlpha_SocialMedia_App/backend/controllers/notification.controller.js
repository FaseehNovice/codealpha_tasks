import Notification from "../models/notification.model.js"

export const getNotification = async (req, res) => {
    try {
        const userID = req.user._id;

        await Notification.updateMany({to: userID},{read: true});
        
        const notifications = await Notification.find({to: userID}).populate({
            path: "from",
            select: "username profileImg",
        })

        res.status(200).json(notifications);
    } catch (error) {
        console.log("Error in getNotifications function",error.message);
        res.status(500).json({error: "Internal Server Error"});
    }
}

export const deleteNotification = async (req, res) => {
    try {
        const userID = req.user._id;

        await Notification.deleteMany({to: userID});

        res.status(200).json({message: "Notifications deleted successfully"});

    } catch (error) {
        console.log("Error in getNotifications function",error.message);
        res.status(500).json({error : "Internal Server Error"});
    }
}