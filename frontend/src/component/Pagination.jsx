

const Pagination = ({ page, setPage, next, previous, count }) => {

    const totalPages = Math.ceil(count / 9)

    const pageNumbers = Array.from(
        { length: totalPages },
        (_, index) => index + 1
    )
    const start = (page - 1) * 5 + 1
    const end = Math.min(page * 5, count)
    return (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 border-t border-gray-200 px-6 py-4 mx-4">
            <p className="text-sm text-gray-500">
                Showing
                <span className="font-semibold text-gray-800">
                    {' '}{start}–{end}{' '}
                </span>
                of
                <span className="font-semibold text-gray-800">
                    {' '}{count}{' '}
                </span>
                books
            </p>
            <div className="flex items-center gap-1 flex-wrap">
                <button
                    disabled={!previous}
                    onClick={() => setPage(page - 1)}
                    className="px-3 py-2 border rounded-md hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Previous
                </button>

                {pageNumbers.map((number) => (
                    <button
                        key={number}
                        onClick={() => setPage(number)}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${page === number
                            ? 'bg-blue-600 text-white'
                            : 'hover:bg-gray-100 text-gray-600'
                            }`}
                    >
                        {number}
                    </button>

                ))}


                <button
                    disabled={!next}
                    onClick={() => setPage(page + 1)}
                    className="px-3 py-2 border rounded-md hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                    Next
                </button>
            </div>
        </div>
    )
}

export default Pagination
