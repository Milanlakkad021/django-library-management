import { Link } from 'react-router-dom'
import Logout from './Logout'
import { useAuth } from '../context/useAuth'

const Navbar = () => {

    const { token, user } = useAuth()

    return (
        <nav className="flex justify-between items-center bg-blue-950 text-white px-6 py-4">

            <h1 className="text-3xl font-bold mb-4">
                Library Management System
            </h1>

            <div className="flex gap-8 mb-4">

                {token && user && (
                    <span>
                        Welcome, {user.username}
                        ({user.is_staff ? 'Staff' : 'Member'})
                    </span>
                )}

                <Link to="/">Book</Link>

                {token && user?.is_staff && (
                    <>
                        <Link to="/borrowrecords">
                            Borrow Records
                        </Link>

                        <Link to="/addbook">
                            Add Book
                        </Link>

                        <Link to="/members">
                            Members
                        </Link>
                    </>
                )}

                {token ? (
                    <Logout />
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Register</Link>
                    </>
                )}

            </div>
        </nav>
    )
}

export default Navbar