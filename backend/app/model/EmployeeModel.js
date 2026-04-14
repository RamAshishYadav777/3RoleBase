const { Schema, model } = require('mongoose');

const employeeSchemaOptions = {
    timestamps: true 
};

const EmployeeSchema = new Schema(
    {
        name: { 
            type: String, 
            required: true 
        },
        position: { 
            type: String, 
            required: true 
        },
        department: { 
            type: String, 
            required: true 
        },
        salary: { 
            type: Number, 
            required: true 
        },
        createdBy: { 
            type: Schema.Types.ObjectId, 
            ref: 'User' 
        }
    }, 
    employeeSchemaOptions
);

module.exports = model('Employee', EmployeeSchema);
