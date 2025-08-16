import { Link } from 'react-router';

export default function Sidebar() {
  return (
    <div className='flex flex-col'>
      <Link to='/dashboard/overview'>Overview</Link>
      <Link to='/dashboard/teams'>Teams</Link>
      <Link to='/dashboard/users'>Users</Link>
      <Link to='/dashboard/settings'>Settings</Link>
    </div>
  )
}