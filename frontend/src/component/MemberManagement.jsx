import { useState, useEffect } from 'react'
import api from '../api/axios'
import { getErrorMessage } from '../utils/errorHandler'

const MemberManagement = () => {

    const [members, setMembers] = useState([])
    const [form, setForm] = useState({
        name: '',
        email: ''
    })

    const [editId, setEditId] = useState(null)
    const [error, setError] = useState(null)

    const fetchMembers = async () => {
        try {
            const response = await api.get('members/')

            const data = response.data

            setMembers(data.results ?? data)

        } catch (err) {
            setError(err.message)
        }
    }

    useEffect(() => {

        const controller = new AbortController()

        api.get('members/', {
            signal: controller.signal
        })
            .then(response => {

                if (controller.signal.aborted) return

                const data = response.data
                setMembers(data.results ?? data)

            })
            .catch(err => {

                if (controller.signal.aborted) return

                setError(getErrorMessage(err))

            })

        return () => controller.abort()

    }, [])
    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {

        e.preventDefault()
        setError(null)

        try {

            if (editId) {
                await api.patch(`members/${editId}/`, form)
            } else {
                await api.post('members/', form)
            }

            setForm({ name: '', email: '' })
            setEditId(null)

            await fetchMembers()

        } catch (err) {
            setError(
                err.response?.data
                    ? JSON.stringify(err.response.data)
                    : err.message
            )
        }
    }

    const handleEdit = (member) => {
        setEditId(member.id)

        setForm({
            name: member.name,
            email: member.email
        })
    }

    const handleDelete = async (id) => {

        if (!window.confirm('Delete this member?')) return

        setError(null)

        try {

            await api.delete(`members/${id}/`)

            await fetchMembers()

        } catch (err) {
            setError(
                err.response?.data?.detail ||
                err.message
            )
        }
    }

    return (
        <div className="p-6">

            <h1 className="text-3xl font-bold mb-6">
                Member Management
            </h1>

            <form onSubmit={handleSubmit}
                className="flex flex-wrap gap-4 mb-6">

                <input
                    name="name"
                    placeholder="Member Name"
                    value={form.name}
                    onChange={handleChange}
                    className="border p-2 rounded"
                    required
                />

                <input
                    type="email"
                    name="email"
                    placeholder="Email"
                    value={form.email}
                    onChange={handleChange}
                    className="border p-2 rounded"
                    required
                />

                <button className="bg-blue-950 text-white px-4 rounded">
                    {editId ? 'Update Member' : 'Add Member'}
                </button>

                {editId && (
                    <button type="button" onClick={() => {
                        setEditId(null)
                        setForm({ name: '', email: '' })
                    }}>
                        Cancel
                    </button>
                )}

            </form>

            {error && (
                <p className="text-red-600 mb-4">{error}</p>
            )}

            <div className="overflow-x-auto">

                <table className="w-full text-left">

                    <thead className="bg-blue-950 text-white">
                        <tr>
                            <th className="p-3">ID</th>
                            <th className="p-3">Name</th>
                            <th className="p-3">Email</th>
                            <th className="p-3">Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {members.map(member => (
                            <tr key={member.id} className="border-b">

                                <td className="p-3">{member.id}</td>
                                <td className="p-3">{member.name}</td>
                                <td className="p-3">{member.email}</td>

                                <td className="p-3 flex gap-4">

                                    <button
                                        onClick={() => handleEdit(member)}
                                        className="text-blue-600">
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(member.id)}
                                        className="text-red-600">
                                        Delete
                                    </button>

                                </td>
                            </tr>
                        ))}
                    </tbody>

                </table>

            </div>
        </div>
    )
}

export default MemberManagement