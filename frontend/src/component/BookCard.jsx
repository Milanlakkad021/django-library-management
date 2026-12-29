import { Link } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

const BookCard = ({ book, onDelete }) => {
    const { user } = useAuth()
    return (
        <div className="flex justify-between items-start gap-4 border bg-cyan-100 rounded-lg p-4 shadow-md">
            <div className="flex-1 min-w-0">
                <h5 className="text-xl font-bold">{book.title}</h5>
                <h5 className="text-lg text-gray-600">Author : {book.author}</h5>
                <h5 className="text-md text-gray-500">ISBN : {book.isbn}</h5>
                <h5 className="text-md text-gray-500">Published Date : {book.published_date}</h5>
            </div>
            <div className="shrink-0">
                {book.cover ? (
                    <img
                        className="h-25 w-25 object-cover rounded"
                        src={book.cover}
                        alt={book.title}
                    />
                ) : (
                    <p className="pt-2">No cover <br /> available</p>
                )}
                {user?.is_staff && (
                    <div className="flex gap-3 mt-4">

                        <Link
                            to={`/editbook/${book.id}`}
                            className="bg-blue-600 text-white px-4 py-2 rounded"
                        >
                            Edit
                        </Link>

                        <button
                            onClick={() => onDelete(book.id)}
                            className="bg-red-600 text-white px-4 py-2 rounded"
                        >
                            Delete
                        </button>

                    </div>
                )}
            </div>
        </div>
    )
}

export default BookCard
