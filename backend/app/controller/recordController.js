const Record = require('../model/RecordModel');

class RecordController {
    async createRecord(req, res) {
        try {
            const { title, description, status } = req.body;
            const newRecord = new Record({ 
                title, 
                description, 
                status, 
                createdBy: req.user.id 
            });
            await newRecord.save();
            console.log(`[LOG]: Record created by ${req.user.name} (Role: ${req.user.role})`);
            res.status(201).json({ success: true, message: 'Record created successfully', data: newRecord });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Error in creating record', error: error.message });
        }
    }

    async getAllRecords(req, res) {
        try {
            const records = await Record.find().populate('createdBy', 'name role');
            res.status(200).json({
                success: true,
                totalRecords: records.length,
                data: records
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Error in fetching records', error: error.message });
        }
    }

    async getRecordById(req, res) {
        try {
            const record = await Record.findById(req.params.id).populate('createdBy', 'name role');
            if (!record) return res.status(404).json({ success: false, message: 'Requested record does not exist.' });
            res.status(200).json({ success: true, data: record });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Error in fetching record', error: error.message });
        }
    }

    async updateRecord(req, res) {
        try {
            const updatedRecord = await Record.findByIdAndUpdate(req.params.id, req.body, { new: true });
            if (!updatedRecord) return res.status(404).json({ success: false, message: 'Requested record does not exist.' });
            console.log(`[LOG]: Record ${req.params.id} updated by ${req.user.name}`);
            res.status(200).json({ success: true, message: 'Record updated successfully', data: updatedRecord });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Error in updating record', error: error.message });
        }
    }

    async deleteRecord(req, res) {
        try {
            const deletedRecord = await Record.findByIdAndDelete(req.params.id);
            if (!deletedRecord) return res.status(404).json({ success: false, message: 'Requested record does not exist.' });
            console.log(`[LOG]: Record ${req.params.id} deleted by ${req.user.name}`);
            res.status(200).json({ success: true, message: 'Record deleted successfully' });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Error in deleting record', error: error.message });
        }
    }
}

module.exports = new RecordController();
