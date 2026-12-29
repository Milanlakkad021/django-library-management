import BookCard from './BookCard'
import EmptyState from './EmptyState'

const BookList = ({ books = [], user, onDelete }) => {

    if (books.length === 0) {
        return (
            <EmptyState
                title="No books found"
                message="Try searching with a different keyword."
            />
        )
    }
    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
            {books.map(function (book) {
                return <BookCard key={book.id} book={book} user={user} onDelete={onDelete} />
            })}
        </div>
    )
}

export default BookList
