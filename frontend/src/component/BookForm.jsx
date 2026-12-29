import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import api from '../api/axios'
import toast from 'react-hot-toast'
import Button from './Button'

const BookForm = ({ onSuccess }) => {

    const { id } = useParams()
    const navigate = useNavigate()

    const [form, setForm] = useState({
        title: '',
        author: '',
        isbn: '',
        published_date: ''
    })

    const [cover, setCover] = useState(null)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const isEdit = Boolean(id)

    useEffect(() => {
        if (!id) return

        const fetchBook = async () => {
            try {
                const response = await api.get(`books/${id}/`)
                const data = response.data

                setForm({
                    title: data.title,
                    author: data.author,
                    isbn: data.isbn,
                    published_date: data.published_date || ''
                })

            } catch (err) {
                setError(err.message)
            }
        }

        fetchBook()

    }, [id])

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        })
    }

    const handleSubmit = async (e) => {

        e.preventDefault()
        setLoading(true)
        setError(null)

        const formData = new FormData()

        Object.entries(form).forEach(([key, value]) => {
            formData.append(key, value)
        })

        if (cover) {
            formData.append('cover', cover)
        }

        try {
            if (id) {
                await api.put(`books/${id}/`, formData)
                toast.success('Book updated successfully')
            } else {
                await api.post('books/', formData)
                toast.success('Book added successfully')
            }

            await onSuccess()
            navigate('/')

        } catch (err) {

            setError(
                err.response?.data
                    ? JSON.stringify(err.response.data)
                    : err.message
            )

        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-lg mx-auto p-6 mt-8 bg-white shadow-lg rounded-lg">

            <h2 className="text-3xl font-bold mb-6">
                {isEdit ? 'Edit Book' : 'Add Book'}
            </h2>

            <form onSubmit={handleSubmit}
                className="flex flex-col gap-4">

                <input
                    name="title"
                    placeholder="Book Title"
                    value={form.title}
                    onChange={handleChange}
                    className="border rounded p-2"
                    required
                />

                <input
                    name="author"
                    placeholder="Author"
                    value={form.author}
                    onChange={handleChange}
                    className="border rounded p-2"
                    required
                />

                <input
                    name="isbn"
                    placeholder="ISBN"
                    value={form.isbn}
                    onChange={handleChange}
                    className="border rounded p-2"
                    required
                />

                <input
                    type="date"
                    name="published_date"
                    value={form.published_date}
                    onChange={handleChange}
                    className="border rounded p-2"
                    required
                />

                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setCover(e.target.files[0])}
                    className="border rounded p-2"
                />

                {error && (
                    <p className="text-red-600 text-sm">
                        {error}
                    </p>
                )}

                <Button type="submit" disabled={loading}>
                    {loading
                        ? 'Saving...'
                        : isEdit ? 'Update Book' : 'Add Book'}
                </Button>

            </form>
        </div>
    )
}

export default BookForm