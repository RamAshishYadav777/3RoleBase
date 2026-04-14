const rolesConfig = require('../config/roles');

const checkPermission = (requiredPermission) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'User not logged in.' });
        }

        const userRole = req.user.role;
        const userPermissions = rolesConfig[userRole] || [];

        if (!userPermissions.includes(requiredPermission)) {
            console.warn(`[SECURITY LOG]: Unauthorized access attempt to ${requiredPermission} by ${req.user.name} (${userRole})`);
            return res.status(403).json({ message: 'User does not have permission.' });
        }

        next();
    };
};

module.exports = checkPermission;
