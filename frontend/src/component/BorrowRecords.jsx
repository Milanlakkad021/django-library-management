import { useState, useEffect } from 'react'
import api from '../api/axios'
import { getErrorMessage } from '../utils/errorHandler'

const BorrowRecords = () => {

    const [records, setRecords] = useState([])
    const [books, setBooks] = useState([])
    const [members, setMembers] = useState([])
    const [book, setBook] = useState('')
    const [member, setMember] = useState('')
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(false)

    const fetchData = async (endpoint) => {

        const response = await api.get(endpoint)

        return response.data
    }

    const fetchRecords = async () => {
        const data = await fetchData('borrowrecords/')
        setRecords(data.results ?? data)

    }

    

    const handleBorrow = async (e) => {

        e.preventDefault()
        setError(null)
        setLoading(true)

        try {

            await api.post('borrowrecords/', {
                book: Number(book),
                member: Number(member)
            })

            setBook('')
            setMember('')

            await fetchRecords()

        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }

    const handleReturn = async (id) => {

        if (!window.confirm('Return this book?')) return

        setError(null)
        setLoading(true)

        try {

            await api.post(`borrowrecords/${id}/return/`)

            await fetchRecords()

        } catch (err) {
            setError(getErrorMessage(err))
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {

        const controller = new AbortController()

        const config = {
            signal: controller.signal
        }

        Promise.all([
            api.get('books/?page_size=50', config),
            api.get('members/', config),
            api.get('borrowrecords/', config)
        ])
            .then(([bookRes, memberRes, recordRes]) => {

                if (controller.signal.aborted) return

                setBooks(
                    bookRes.data.results ?? bookRes.data
                )

                setMembers(
                    memberRes.data.results ?? memberRes.data
                )

                setRecords(
                    recordRes.data.results ?? recordRes.data
                )

            })
            .catch(err => {

                if (controller.signal.aborted) return

                setError(getErrorMessage(err))

            })

        return () => controller.abort()

    }, [])
    return (
        <div className="p-6">

            <h1 className="text-3xl font-bold mb-6">
                Borrow and Return Management
            </h1>

            <form onSubmit={handleBorrow}
                className="flex flex-wrap gap-4 mb-6">

                <select
                    value={book}
                    onChange={(e) => setBook(e.target.value)}
                    className="border rounded p-2"
                    required
                >
                    <option value="">Select Book</option>

                    {books.map(b => (
                        <option key={b.id} value={b.id}>
                            {b.title}
                        </option>
                    ))}
                </select>

                <select
                    value={member}
                    onChange={(e) => setMember(e.target.value)}
                    className="border rounded p-2"
                    required
                >
                    <option value="">Select Member</option>

                    {members.map(m => (
                        <option key={m.id} value={m.id}>
                            {m.name}
                        </option>
                    ))}
                </select>

                <button
                    disabled={loading}
                    className="bg-blue-950 text-white px-4 py-2 rounded"
                >
                    {loading ? 'Processing...' : 'Borrow Book'}
                </button>

            </form>

            {error && (
                <p className="text-red-600 mb-4">
                    {error}
                </p>
            )}

            <div className="overflow-x-auto">

                <table className="w-full text-left">

                    <thead className="bg-blue-950 text-white">
                        <tr>
                            <th className="p-3">Book</th>
                            <th className="p-3">Member</th>
                            <th className="p-3">Borrow Date</th>
                            <th className="p-3">Return Date</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {records.map(record => (
                            <tr key={record.id}
                                className="border-b">

                                <td className="p-3">
                                    {record.book_title}
                                </td>

                                <td className="p-3">
                                    {record.member_name}
                                </td>

                                <td className="p-3">
                                    {record.borrowdate}
                                </td>

                                <td className="p-3">
                                    {record.returndate || '-'}
                                </td>

                                <td className="p-3">
                                    {record.returndate ? (
                                        <span className="text-green-600">
                                            Returned
                                        </span>
                                    ) : (
                                        <span className="text-orange-600">
                                            Borrowed
                                        </span>
                                    )}
                                </td>

                                <td className="p-3">
                                    {!record.returndate && (
                                        <button
                                            disabled={loading}
                                            onClick={() =>
                                                handleReturn(record.id)
                                            }
                                            className="bg-green-600 text-white px-3 py-1 rounded"
                                        >
                                            Return
                                        </button>
                                    )}
                                </td>

                            </tr>
                        ))}
                    </tbody>

                </table>

            </div>
        </div>
    )
}

export default BorrowRecords