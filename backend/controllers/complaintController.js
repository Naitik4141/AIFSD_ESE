const Complaint = require('../models/Complaint');

exports.addComplaint = async (req, res) => {
    try {
        const { name, email, title, description, category, location, aiAnalysis } = req.body;

        // Validation for required fields based on requirements
        if (!title || !email || !description) {
            return res.status(400).json({ msg: 'Validation error: title, email, and description are required' });
        }

        const newComplaint = new Complaint({
            name,
            email,
            title,
            description,
            category,
            location,
            userId: req.user ? req.user.id : null,
            aiAnalysis: aiAnalysis || {}
        });

        const complaint = await newComplaint.save();
        res.json({ msg: 'Complaint stored successfully', complaint });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find().sort({ createdAt: -1 });
        res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.updateComplaintStatus = async (req, res) => {
    try {
        const { status } = req.body;
        let complaint = await Complaint.findById(req.params.id);

        if (!complaint) return res.status(404).json({ msg: 'Complaint not found' });

        complaint.status = status;
        await complaint.save();

        res.json({ msg: 'Updated status shown', complaint });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};

exports.searchComplaintByLocation = async (req, res) => {
    try {
        const { location } = req.query;
        if (!location) {
            return res.status(400).json({ msg: 'Location query parameter is required' });
        }
        // Case-insensitive regex search
        const complaints = await Complaint.find({ location: { $regex: location, $options: 'i' } });
        res.json(complaints);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
