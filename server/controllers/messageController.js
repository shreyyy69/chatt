const Message = require('../models/Message');

const getMessages = async (req, res) => {
    try {
        const { room } = req.params;
        const messages = await Message.find({ room }).populate('sender', 'username avatar');
        res.status(200).json(messages);
    } catch (error) {
        res.status(500).json({ message: "Something went wrong" });
    }
};

module.exports = { getMessages };
