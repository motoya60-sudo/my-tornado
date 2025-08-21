import { Outlet } from 'react-router';
import Sidebar from '../components/Sidebar';

export default function DashboardLayout() {
  return (
    <div className='flex'>
      <aside className='w-32'>
        <Sidebar />
      </aside>
      <main className='flex-1'>
        <Outlet /> 
      </main>
    </div>
  );
}
