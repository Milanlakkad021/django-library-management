import { useState, useEffect, useCallback } from 'react'
import BookList from './component/BookList'
import Navbar from './component/Navbar'
import { Route, Routes } from 'react-router-dom'
import Dashboard from './component/Dashboard'
import Login from './component/Login'
import StaffRoute from './component/StaffRoute'
import BookForm from './component/BookForm'
import MemberManagement from './component/MemberManagement'
import BorrowRecords from './component/BorrowRecords'
import Register from './component/Register'
import api from './api/axios'
import toast, { Toaster } from 'react-hot-toast'
import { getErrorMessage } from './utils/errorHandler'
import Loader from './component/Loader'

const App = () => {

  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [count, setCount] = useState(0)
  const [next, setNext] = useState(null)
  const [previous, setPrevious] = useState(null)


  const fetchBooks = useCallback(async (signal) => {

    setError(null)

    try {
      const response = await api.get('books/', {
        params: { search, page },
        signal
      })

      setBooks(response.data.results)
      setCount(response.data.count)
      setNext(response.data.next)
      setPrevious(response.data.previous)

    } catch (err) {

      if (err.code === 'ERR_CANCELED') return

      setError(getErrorMessage(err))

    } finally {
      if (!signal?.aborted) {
        setLoading(false)
      }
    }
  }, [search, page])

  useEffect(() => {

    const controller = new AbortController()

    const timer = setTimeout(() => {
        fetchBooks(controller.signal)
    }, 500)

    return () => {
        clearTimeout(timer)
        controller.abort()
    }

}, [fetchBooks])

  const handleSearch = (value) => {
    setSearch(value)
    setPage(1)
  }

  // Delete Book
  const handleDeleteBook = async (id) => {

    if (!window.confirm(
      'Are you sure you want to delete this book?'
    )) {
      return
    }

    try {

      await api.delete(`books/${id}/`)

      toast.success('Book deleted successfully')
      if (books.length === 1 && page > 1) {
        setPage(page - 1)
      } else {
        await fetchBooks()
      }

    } catch (err) {
      toast.error(getErrorMessage(err))
    }
  }

  return (
    <div>
      <Toaster
        position="top-right"
        reverseOrder={false}
      />
      <Navbar />

      <Routes>

        <Route
          path="/"
          element={
            loading ? (
              <Loader message="Loading books..." />
            ) : (
              <>
                {error && (
                  <p className="text-red-600">
                    {error}
                  </p>
                )}

                <Dashboard
                  books={books}
                  search={search}
                  handleSearch={handleSearch}
                  page={page}
                  setPage={setPage}
                  count={count}
                  next={next}
                  previous={previous}
                   
                  onDelete={handleDeleteBook}
                />
              </>
            )
          }
        />

        <Route
          path="/booklist"
          element={
            <BookList
              books={books}
               
              onDelete={handleDeleteBook}
            />
          }
        />

        <Route
          path="/login"
          element={<Login />}
        />
        <Route path="/register" element={<Register />} />

        <Route
          path="/borrowrecords"
          element={
            <StaffRoute>
              <BorrowRecords />
            </StaffRoute>
          }
        />

        <Route
          path="/addbook"
          element={
            <StaffRoute>
              <BookForm
                key="add"
                onSuccess={fetchBooks}
              />
            </StaffRoute>
          }
        />

        <Route
          path="/editbook/:id"
          element={
            <StaffRoute>
              <BookForm
                key="edit"
                onSuccess={fetchBooks}
              />
            </StaffRoute>
          }
        />

        <Route
          path="/members"
          element={
            <StaffRoute>
              <MemberManagement />
            </StaffRoute>
          }
        />

      </Routes>

    </div>
  )
}

export default App