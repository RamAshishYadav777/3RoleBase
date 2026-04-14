const { Schema, model } = require('mongoose');

const recordSchemaOptions = {
    timestamps: true 
};

const RecordSchema = new Schema(
    {
        title: { 
            type: String, 
            required: true 
        },
        description: { 
            type: String 
        },
        status: { 
            type: String, 
            enum: ['pending', 'in-progress', 'completed'], 
            default: 'pending' 
        },
        createdBy: { 
            type: Schema.Types.ObjectId, 
            ref: 'User',
            required: true
        }
    }, 
    recordSchemaOptions
);

module.exports = model('Record', RecordSchema);
