import { useState, useEffect } from 'react'
import StatCard from './StatCard'
import BookList from './BookList'
import SearchBar from './SearchBar'
import Pagination from './Pagination'
import api from '../api/axios'
import { getErrorMessage } from '../utils/errorHandler'

const Dashboard = ({ books, search, handleSearch, page, setPage, count, next, previous, onDelete }) => {

    const [stats, setStats] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)


    useEffect(() => {

        const controller = new AbortController()

        const fetchStats = async () => {

            try {
                const response = await api.get('dashboard/', {
                    signal: controller.signal
                })

                setStats(response.data)

            } catch (err) {

                if (controller.signal.aborted) return

                setError(getErrorMessage(err))

            } finally {

                if (!controller.signal.aborted) {
                    setLoading(false)
                }
            }
        }

        fetchStats()

        return () => controller.abort()

    }, [])

    if (loading) {
        return <h2>Loading dashboard...</h2>
    }

    if (error) {
        return <h2>{error}</h2>
    }

    if (!stats) {
        return <h3>No statistics available</h3>
    }
    return (
        <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 m-4">
                <StatCard title="Total Books" value={stats.total_books} color="text-blue-600" />
                <StatCard title="Total Members" value={stats.total_members} color="text-purple-600" />
                <StatCard title="Borrowed Books" value={stats.borrowed_books} color="text-orange-600" />
                <StatCard title="Returned Books" value={stats.returned_books} color="text-green-600" />
            </div>
            <div>
                <SearchBar search={search} setSearch={handleSearch} />
                <BookList books={books} onDelete={onDelete} />
                {count > 0 && (
                    <Pagination
                        page={page}
                        setPage={setPage}
                        count={count}
                        next={next}
                        previous={previous}
                    />
                )}
            </div>
        </div>
    )
}

export default Dashboard
