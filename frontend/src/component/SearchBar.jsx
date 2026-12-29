
const SearchBar = ({ search, setSearch }) => {
    return (
        <div className="p-4">
            <input
                type="text"
                placeholder="Search by title, author or ISBN..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border rounded-lg p-3 w-107"
            />
        </div>
  )
}

export default SearchBar
