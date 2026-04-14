const Employee = require('../model/EmployeeModel');

class EmployeeController {
    async createEmployee(req, res) {
        try {
            const { name, position, department, salary } = req.body;
            const newEmployee = new Employee({ name, position, department, salary, createdBy: req.user._id });
            await newEmployee.save();
            res.status(201).json({ message: 'Employee created successfully', employee: newEmployee });
        } catch (error) {
            res.status(500).json({ message: 'Error in creating employee', error: error.message });
        }
    }

    async getAllEmployees(req, res) {
        try {
            const employees = await Employee.find().populate('createdBy', 'name role');
            res.status(200).json({
                totalEmployees: employees.length,
                employees: employees
            });
        } catch (error) {
            res.status(500).json({ message: 'Error in fetching employees', error: error.message });
        }
    }

    async getEmployeeById(req, res) {
        try {
            const employee = await Employee.findById(req.params.id);
            if (!employee) return res.status(404).json({ message: 'Requested record does not exist.' });
            res.status(200).json(employee);
        } catch (error) {
            res.status(500).json({ message: 'Error in fetching employee', error: error.message });
        }
    }

    async updateEmployee(req, res) {
        try {
            const updatedEmployee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
            if (!updatedEmployee) return res.status(404).json({ message: 'Requested record does not exist.' });
            res.status(200).json({ message: 'Employee updated successfully', employee: updatedEmployee });
        } catch (error) {
            res.status(500).json({ message: 'Error in updating employee', error: error.message });
        }
    }

    async deleteEmployee(req, res) {
        try {
            const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);
            if (!deletedEmployee) return res.status(404).json({ message: 'Requested record does not exist.' });
            res.status(200).json({ message: 'Employee deleted successfully' });
        } catch (error) {
            res.status(500).json({ message: 'Error in deleting employee', error: error.message });
        }
    }
}

module.exports = new EmployeeController();
