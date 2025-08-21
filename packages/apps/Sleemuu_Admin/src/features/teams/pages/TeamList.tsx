import Modal from '@/components/Modal';
import useModal from '@/hooks/useModal';
import { Link } from 'react-router';

export default function TeamList() {
  const [isOpen, openModal, closeModal] = useModal();

  const teams = [
    {
      teamId: 1,
      name: 'Sleemuu'
    }
  ]

  return (
    <>
      <h1>Team List</h1>
      {teams.map(({ teamId, name }) => 
        <div key={teamId}>
          <Link to={`/dashboard/teams/${teamId}`}>{name}</Link>
        </div>
      )}
      <button
        className='cursor-pointer'
        onClick={() => openModal('new-team')}
      >
        New Team
      </button>

      <Modal
        className='relative w-full sm:max-w-2xl lg:max-w-4xl h-8/12 bg-white rounded-xl mx-6 sm:mx-0'
        isOpen={isOpen('new-team')}
        onClose={closeModal}
      >
        <div className='w-full sm:max-w-xl lg:max-w-3xl my-4 mx-4 sm:mx-auto'>
          New Team
        </div>
      </Modal>
    </>
  )
}