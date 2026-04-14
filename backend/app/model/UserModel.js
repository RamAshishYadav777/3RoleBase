const { Schema, model } = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchemaOptions = {
    timestamps: true 
};

const UserSchema = new Schema(
    {
        name: { 
            type: String, 
            required: true 
        },
        email: { 
            type: String, 
            required: true, 
            unique: true 
        },
        password: { 
            type: String, 
            required: true 
        },
        role: { 
            type: String, 
            enum: ['admin', 'manager', 'employee'], 
            default: 'employee' 
        },
        isActive: {
            type: Boolean,
            default: true
        },
        is_verified: {
            type: Boolean,
            default: false
        },
        is_admin: {
            type: String,
            default: "user"
        }
    }, 
    userSchemaOptions
);

UserSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = model('User', UserSchema);
