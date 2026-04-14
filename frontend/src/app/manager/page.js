"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import * as yup from "yup";
import api from "../utils/axiosConfig";

const employeeSchema = yup.object().shape({
    name: yup.string().min(2, "Name must be at least 2 characters").required("Name is required"),
    position: yup.string().required("Position is required"),
    department: yup.string().required("Department is required"),
    salary: yup.number().typeError("Salary must be a number").positive("Salary must be positive").required("Salary is required")
});

export default function Dashboard() {
    const router = useRouter();
    const [role, setRole] = useState(null);
    const [userName, setUserName] = useState("");
    const [employees, setEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isLoading, setIsLoading] = useState(true);

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [editId, setEditId] = useState(null);
    const [newEmp, setNewEmp] = useState({ name: "", position: "", department: "", salary: "" });

    const openEditModal = (emp) => {
        setIsEditing(true);
        setEditId(emp._id);
        setNewEmp({ name: emp.name, position: emp.position, department: emp.department, salary: emp.salary });
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setIsEditing(false);
        setEditId(null);
        setNewEmp({ name: "", position: "", department: "", salary: "" });
    };

    useEffect(() => {
        const userRole = localStorage.getItem("userRole");
        const token = localStorage.getItem("token");
        const storedName = localStorage.getItem("userName");
        if (!userRole || !token || userRole !== 'manager') {
            handleLogout();
            return;
        }
        setRole(userRole);
        if (storedName && storedName !== "undefined" && storedName.trim() !== "") {
            setUserName(storedName);
        } else {
            setUserName("");
        }
        fetchEmployees();
    }, [router]);

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/employees');
            const data = res.data;
            if (res.status === 200) {
                setEmployees(data.employees || []);
            } else {
                if (res.status === 401 || res.status === 403) {
                    handleLogout();
                    return;
                }
                console.error("Failed to fetch:", data.message || "Unknown error");
            }
        } catch (error) {
            console.error("Error fetching employees:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
           const endpoint = localStorage.getItem("userRole") === "admin" ? `/admin/logout` : `/user/logout`;
           await api.post(endpoint);
        } catch(e) {}
        localStorage.removeItem("userRole");
        localStorage.removeItem("userName");
        localStorage.removeItem("token");
        router.push("/");
    };

    const handleDelete = async (id) => {
        if (role !== "admin") return;
        
        try {
            const res = await api.delete(`/employees/${id}`);
            if (res.status === 200) {
                setEmployees(employees.filter((u) => u._id !== id));
                toast.success("Employee deleted successfully", { style: { background: '#333', color: '#fff' }});
            } else {
                const data = res.data;
                toast.error(data.message || "Failed to delete", { style: { background: '#333', color: '#fff' }});
            }
        } catch (error) {
            console.error("Error deleting:", error);
            toast.error("Error deleting employee", { style: { background: '#333', color: '#fff' }});
        }
    };

    const handleSubmitEmployee = async (e) => {
        e.preventDefault();

        try {
            await employeeSchema.validate(newEmp);
        } catch (err) {
            if (err instanceof yup.ValidationError) {
                toast.error(err.message, { style: { background: '#333', color: '#fff' } });
                return;
            }
        }

        try {
            const url = isEditing ? `/employees/${editId}` : `/employees`;
            const method = isEditing ? "put" : "post";

            const res = await api[method](url, { ...newEmp, salary: Number(newEmp.salary) });

            const data = res.data;
            if (res.status === 200 || res.status === 201) {
                if (isEditing) {
                    setEmployees(employees.map(emp => emp._id === editId ? data.employee : emp));
                    toast.success("Employee updated successfully", { style: { background: '#333', color: '#fff' }});
                } else {
                    setEmployees([...employees, data.employee]);
                    toast.success("Employee added successfully", { style: { background: '#333', color: '#fff' }});
                }
                closeModal();
            } else {
                toast.error(data.message || (isEditing ? "Failed to update employee" : "Failed to add employee"), { style: { background: '#333', color: '#fff' }});
            }

        } catch (error) {
            console.error(isEditing ? "Error updating:" : "Error adding:", error);
            toast.error("An error occurred", { style: { background: '#333', color: '#fff' }});
        }
    }

    if (!role) return <div className="min-h-screen flex items-center justify-center text-xl text-zinc-400">Loading Dashboard...</div>;

    const filteredEmployees = employees.filter((e) =>
        e.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.department?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getRoleBadge = (roleName) => {
        switch (roleName) {
            case 'admin': return "bg-rose-500/10 text-rose-400 border-rose-500/20";
            case 'manager': return "bg-violet-500/10 text-violet-400 border-violet-500/20";
            default: return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
        }
    }

    return (
        <div className="min-h-screen flex flex-col">
            <header className="glass-panel flex justify-between items-center px-8 py-4 sticky top-0 z-10 rounded-none border-x-0 border-t-0 bg-black/40">
                <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent shadow-[0_0_20px_rgba(139,92,246,0.2)]"></div>
                    <h2 className="text-xl font-bold tracking-tight text-white">Manager Dashboard</h2>
                </div>

                <div className="flex items-center gap-6">
                    <div className="text-sm font-medium text-zinc-400 flex items-center gap-2">
                        Signed in as <span className={`badge border ${getRoleBadge(role)} capitalize`}>{role}</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 text-sm border border-white/10 rounded-lg transition-all hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 text-white"
                    >
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                        </svg>
                        Sign Out
                    </button>
                </div>
            </header>

            <main className="flex-1 w-full max-w-7xl mx-auto p-8 animate-fade-in">
                <div className="flex justify-between items-end mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-white mb-2">
                            Welcome back, <span className="text-primary">{userName}</span>
                        </h1>
                        <p className="text-zinc-400">View and manage your organization's employees.</p>
                    </div>
                    <div className="flex gap-4">
                        <input
                            type="text"
                            placeholder="Search employees..."
                            className="input-field w-64 h-12"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        {(role === "admin" || role === "manager") && (
                            <button 
                                onClick={() => setShowModal(true)}
                                className="btn-primary h-12 flex items-center shadow-none hover:-translate-y-0 text-sm"
                            >
                                + Add Employee
                            </button>
                        )}
                    </div>
                </div>

                <div className="glass-panel overflow-x-auto border-none">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-white/10 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                                <th className="px-6 py-4">Name</th>
                                <th className="px-6 py-4">Position</th>
                                <th className="px-6 py-4">Department</th>
                                <th className="px-6 py-4">Salary</th>
                                {(role === "admin" || role === "manager") && <th className="px-6 py-4 text-right">Actions</th>}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {isLoading ? (
                                <tr>
                                    <td colSpan="5" className="text-center py-12 text-zinc-500">
                                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full spin-slow mx-auto"></div>
                                    </td>
                                </tr>
                            ) : filteredEmployees.length === 0 ? (
                                <tr>
                                    <td colSpan={role === "admin" || role === "manager" ? 5 : 4} className="text-center py-12 text-zinc-500">
                                        No employees found matching your search.
                                    </td>
                                </tr>
                            ) : (
                                filteredEmployees.map((emp) => (
                                    <tr key={emp._id} className="transition-colors hover:bg-white/5 group">
                                        <td className="px-6 py-4 flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xl ring-1 ring-primary/20">
                                                {emp.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-semibold text-white text-sm">{emp.name}</div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 align-middle text-zinc-300 text-sm">
                                            {emp.position}
                                        </td>
                                        <td className="px-6 py-4 align-middle">
                                            <span className="badge border bg-zinc-500/10 text-zinc-400 border-zinc-500/20 capitalize">
                                                {emp.department}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 align-middle text-sm text-zinc-300">
                                            ${emp.salary?.toLocaleString()}
                                        </td>
                                        {(role === "admin" || role === "manager") && (
                                            <td className="px-6 py-4 align-middle text-right">
                                                <div className="flex justify-end gap-2">
                                                    {role === "admin" && (
                                                        <>
                                                            <button
                                                                onClick={() => openEditModal(emp)}
                                                                className="px-3 py-1 text-xs border border-white/10 rounded-md hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-colors text-zinc-300"
                                                            >
                                                                Edit
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(emp._id)}
                                                                className="px-3 py-1 text-xs border border-white/10 rounded-md hover:bg-rose-500/10 hover:border-rose-500/50 hover:text-rose-400 transition-colors text-zinc-300"
                                                            >
                                                                Delete
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </main>

            {/* Add Employee Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
                    <div className="glass-panel w-full max-w-md p-8 relative">
                        <button 
                            onClick={closeModal}
                            className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                        
                        <h2 className="text-2xl font-bold text-white mb-6">
                            {isEditing ? "Update Employee" : "Add New Employee"}
                        </h2>
                        
                        <form onSubmit={handleSubmitEmployee} className="flex flex-col gap-4">
                            <div>
                                <label className="input-label">Full Name</label>
                                <input 
                                    className="input-field" 
                                    required 
                                    value={newEmp.name} 
                                    onChange={e => setNewEmp({...newEmp, name: e.target.value})} 
                                    placeholder="Jane Doe"
                                />
                            </div>
                            <div>
                                <label className="input-label">Position</label>
                                <input 
                                    className="input-field" 
                                    required 
                                    value={newEmp.position} 
                                    onChange={e => setNewEmp({...newEmp, position: e.target.value})} 
                                    placeholder="Software Engineer"
                                />
                            </div>
                            <div>
                                <label className="input-label">Department</label>
                                <input 
                                    className="input-field" 
                                    required 
                                    value={newEmp.department} 
                                    onChange={e => setNewEmp({...newEmp, department: e.target.value})} 
                                    placeholder="Engineering"
                                />
                            </div>
                            <div>
                                <label className="input-label">Salary</label>
                                <input 
                                    type="number"
                                    className="input-field" 
                                    required 
                                    value={newEmp.salary} 
                                    onChange={e => setNewEmp({...newEmp, salary: e.target.value})} 
                                    placeholder="85000"
                                />
                            </div>
                            <button type="submit" className="btn-primary mt-2 flex justify-center items-center h-12 text-sm">
                                {isEditing ? "Save Changes" : "Create Employee"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
