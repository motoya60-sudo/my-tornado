import { Link } from 'react-router'

export default function Header({
  userIsLoggedIn
}: {
  userIsLoggedIn: boolean
}) {
  return (

    <header className="w-full bg-white shadow-md z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center h-16">
        <h1>Sleemuu</h1>
        {userIsLoggedIn ? (
          <div>
            <button>Log Out</button>
          </div>
        ) : (
          <div>
            <Link to='/signin'>
              Sign In
            </Link>
            <Link to='/signup'>
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}