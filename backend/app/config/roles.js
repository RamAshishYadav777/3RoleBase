const roles = {
  admin: [
    "create_record",
    "read_record",
    "update_record",
    "delete_record",
    "manage_users",
    "assign_roles",
    "view_users"
  ],
  manager: [
    "create_record",
    "read_record",
    "update_record",
    "view_users"
  ],
  employee: [
    "create_record",
    "read_record"
  ]
};

module.exports = roles;
